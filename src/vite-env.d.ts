/// <reference types="vite/client" />

interface Window {
  ipcRenderer: import('electron').IpcRenderer
  api: {
    getProfiles: () => Promise<import('./types/ipc').IpcResponse<import('./types/database').Profile[]>>
  }
}
