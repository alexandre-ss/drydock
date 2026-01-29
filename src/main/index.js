import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { Client } from 'ssh2'

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        show: false,
        backgroundColor: '#0f0f0f', // Dark premium background
        autoHideMenuBar: true,
        ...(process.platform === 'linux' ? { icon: join(__dirname, '../../build/icon.png') } : {}),
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })

    mainWindow.on('ready-to-show', () => {
        mainWindow.show()
    })

    mainWindow.webContents.setWindowOpenHandler((details) => {
        shell.openExternal(details.url)
        return { action: 'deny' }
    })

    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
        mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }
}

app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.drydock.app')

    app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window)
    })

    createWindow()

    let activeSession = null;

    // IPC Handlers
    ipcMain.handle('ssh-connect', async (event, config) => {
        return new Promise((resolve, reject) => {
            // Close existing session if any
            if (activeSession) {
                try { activeSession.end(); } catch (e) { }
                activeSession = null;
            }

            const conn = new Client();

            const connectionConfig = {
                host: config.host,
                port: config.port,
                username: config.username,
                readyTimeout: 20000,
                keepaliveInterval: 1000
            };

            if (config.password) {
                connectionConfig.password = config.password;
            }

            if (config.privateKeyPath) {
                try {
                    connectionConfig.privateKey = require('fs').readFileSync(config.privateKeyPath);
                } catch (readErr) {
                    reject({ success: false, message: `Failed to read key file: ${readErr.message}` });
                    return;
                }
            }

            conn.on('ready', () => {
                console.log('Client :: ready');
                activeSession = conn;
                resolve({ success: true, message: 'Connected successfully' });
            }).on('error', (err) => {
                console.error('Client :: error', err);
                reject({ success: false, message: err.message });
            }).connect(connectionConfig);
        });
    });

    ipcMain.handle('ssh-disconnect', async () => {
        if (activeSession) {
            activeSession.end();
            activeSession = null;
        }
        return { success: true };
    });

    ipcMain.handle('docker-command', async (event, command) => {
        if (!activeSession) {
            throw new Error('No active SSH session');
        }

        return new Promise((resolve, reject) => {
            // Simple whitelist check for security (MVP level)
            if (!command.startsWith('docker')) {
                reject(new Error('Only docker commands are allowed'));
                return;
            }

            activeSession.exec(command, (err, stream) => {
                if (err) {
                    reject(err);
                    return;
                }

                let stdout = '';
                let stderr = '';

                stream.on('close', (code, signal) => {
                    if (code === 0) {
                        resolve(stdout);
                    } else {
                        reject(new Error(stderr || stdout || `Command exited with code ${code}`));
                    }
                }).on('data', (data) => {
                    stdout += data;
                }).stderr.on('data', (data) => {
                    stderr += data;
                });
            });
        });
    });

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})
