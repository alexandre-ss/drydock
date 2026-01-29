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

    // IPC Handlers
    ipcMain.handle('ssh-connect', async (event, config) => {
        return new Promise((resolve, reject) => {
            const conn = new Client();

            const connectionConfig = {
                host: config.host,
                port: config.port,
                username: config.username,
            };

            if (config.password) {
                connectionConfig.password = config.password;
            }

            if (config.privateKeyPath) {
                try {
                    // sync read is fine here as it's triggered by user action and file is small
                    connectionConfig.privateKey = require('fs').readFileSync(config.privateKeyPath);
                } catch (readErr) {
                    reject({ success: false, message: `Failed to read key file: ${readErr.message}` });
                    return;
                }
            }

            conn.on('ready', () => {
                console.log('Client :: ready');
                conn.end();
                resolve({ success: true, message: 'Connected successfully' });
            }).on('error', (err) => {
                console.error('Client :: error', err);
                reject({ success: false, message: err.message });
            }).connect(connectionConfig);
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
