"use strict";
const electron = require("electron");
const path = require("path");
const utils = require("@electron-toolkit/utils");
const ssh2 = require("ssh2");
function createWindow() {
  const mainWindow = new electron.BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    backgroundColor: "#0f0f0f",
    // Dark premium background
    autoHideMenuBar: true,
    ...process.platform === "linux" ? { icon: path.join(__dirname, "../../build/icon.png") } : {},
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false
    }
  });
  mainWindow.on("ready-to-show", () => {
    mainWindow.show();
  });
  mainWindow.webContents.setWindowOpenHandler((details) => {
    electron.shell.openExternal(details.url);
    return { action: "deny" };
  });
  if (utils.is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
}
electron.app.whenReady().then(() => {
  utils.electronApp.setAppUserModelId("com.drydock.app");
  electron.app.on("browser-window-created", (_, window) => {
    utils.optimizer.watchWindowShortcuts(window);
  });
  createWindow();
  let activeSession = null;
  electron.ipcMain.handle("ssh-connect", async (event, config) => {
    return new Promise((resolve, reject) => {
      if (activeSession) {
        try {
          activeSession.end();
        } catch (e) {
        }
        activeSession = null;
      }
      const conn = new ssh2.Client();
      const connectionConfig = {
        host: config.host,
        port: config.port,
        username: config.username,
        readyTimeout: 2e4,
        keepaliveInterval: 1e3
      };
      if (config.password) {
        connectionConfig.password = config.password;
      }
      if (config.privateKeyPath) {
        try {
          connectionConfig.privateKey = require("fs").readFileSync(config.privateKeyPath);
        } catch (readErr) {
          reject({ success: false, message: `Failed to read key file: ${readErr.message}` });
          return;
        }
      }
      conn.on("ready", () => {
        console.log("Client :: ready");
        activeSession = conn;
        resolve({ success: true, message: "Connected successfully" });
      }).on("error", (err) => {
        console.error("Client :: error", err);
        reject({ success: false, message: err.message });
      }).connect(connectionConfig);
    });
  });
  electron.ipcMain.handle("ssh-disconnect", async () => {
    if (activeSession) {
      activeSession.end();
      activeSession = null;
    }
    return { success: true };
  });
  electron.ipcMain.handle("docker-command", async (event, command) => {
    if (!activeSession) {
      throw new Error("No active SSH session");
    }
    return new Promise((resolve, reject) => {
      if (!command.startsWith("docker")) {
        reject(new Error("Only docker commands are allowed"));
        return;
      }
      activeSession.exec(command, (err, stream) => {
        if (err) {
          reject(err);
          return;
        }
        let stdout = "";
        let stderr = "";
        stream.on("close", (code, signal) => {
          if (code === 0) {
            resolve(stdout);
          } else {
            reject(new Error(stderr || stdout || `Command exited with code ${code}`));
          }
        }).on("data", (data) => {
          stdout += data;
        }).stderr.on("data", (data) => {
          stderr += data;
        });
      });
    });
  });
  electron.app.on("activate", function() {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
