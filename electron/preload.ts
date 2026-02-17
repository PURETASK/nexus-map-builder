import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  dialog: {
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),
    saveDirectory: () => ipcRenderer.invoke('dialog:saveDirectory'),
    saveFile: (options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }) =>
      ipcRenderer.invoke('dialog:saveFile', options),
    openFile: (filters?: { name: string; extensions: string[] }[]) =>
      ipcRenderer.invoke('dialog:openFile', filters)
  },
  fs: {
    readFile: (filepath: string) => ipcRenderer.invoke('fs:readFile', filepath),
    writeFile: (filepath: string, content: string) =>
      ipcRenderer.invoke('fs:writeFile', filepath, content),
    mkdir: (dirpath: string) => ipcRenderer.invoke('fs:mkdir', dirpath),
    exists: (filepath: string) => ipcRenderer.invoke('fs:exists', filepath),
    copyFile: (src: string, dest: string) => ipcRenderer.invoke('fs:copyFile', src, dest)
  },
  export: {
    png: (dataUrl: string, filepath: string) =>
      ipcRenderer.invoke('export:png', dataUrl, filepath),
    saveFile: (options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }) =>
      ipcRenderer.invoke('dialog:saveFile', options),
    writeFile: (filepath: string, content: string | Uint8Array) =>
      ipcRenderer.invoke('export:writeFile', filepath, content),
    mkdir: (dirpath: string) => ipcRenderer.invoke('fs:mkdir', dirpath)
  }
});
