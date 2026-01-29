import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
    connectSSH: (config) => ipcRenderer.invoke('ssh-connect', config),
    disconnectSSH: () => ipcRenderer.invoke('ssh-disconnect'),
    execDockerCommand: (command) => ipcRenderer.invoke('docker-command', command)
}

if (process.contextIsolated) {
    try {
        contextBridge.exposeInMainWorld('electron', electronAPI)
        contextBridge.exposeInMainWorld('api', api)
    } catch (error) {
        console.error(error)
    }
} else {
    window.electron = electronAPI
    window.api = api
}
