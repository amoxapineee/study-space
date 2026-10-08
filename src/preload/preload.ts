// oxlint-disable eslint-plugin-unicorn/no-empty-file
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld('api', {
  scanFolder: (path: string) => ipcRenderer.invoke('files:scan', path),
  getSubjects: () => ipcRenderer.invoke('subjects:getAll'),
  getSubjectByID: (id: number) => ipcRenderer.invoke('subjects:getById', id),
  createSubject: (data: any) => ipcRenderer.invoke('subjects:create', data),
  deleteSubject: (id: number) => ipcRenderer.invoke('subjects:delete', id),
});
