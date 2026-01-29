"use strict";
const electron = require("electron");
const preload = require("@electron-toolkit/preload");
const api = {
  connectSSH: (config) => electron.ipcRenderer.invoke("ssh-connect", config),
  disconnectSSH: () => electron.ipcRenderer.invoke("ssh-disconnect"),
  execDockerCommand: (command) => electron.ipcRenderer.invoke("docker-command", command)
};
if (process.contextIsolated) {
  try {
    electron.contextBridge.exposeInMainWorld("electron", preload.electronAPI);
    electron.contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  window.electron = preload.electronAPI;
  window.api = api;
}
