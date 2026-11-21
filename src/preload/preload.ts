// oxlint-disable eslint-plugin-unicorn/no-empty-file
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld('api', {
  // subjects
  getSubjects: () => ipcRenderer.invoke('subjects:getAll'),
  getSubjectById: (id: number) => ipcRenderer.invoke('subjects:getById', id),
  createSubject: (data: {
    title: string;
    teacher?: string;
    semester?: string;
    color?: string;
  }) => ipcRenderer.invoke('subjects:create', data),
  deleteSubject: (id: number) => ipcRenderer.invoke('subjects:delete', id),

  // works
  getWorksBySubject: (subjectId: number) =>
    ipcRenderer.invoke('works:getBySubject', subjectId),
  getNotesBySubject: (subjectId: number) =>
    ipcRenderer.invoke('works:getNotesBySubject', subjectId),
  getDummyWork: (subjectId: number) =>
    ipcRenderer.invoke('works:getDummy', subjectId),
  getWorkById: (id: number) => ipcRenderer.invoke('works:getById', id),
  createWork: (data: {
    subjectId: number;
    title: string;
    type: 'work' | 'note';
    deadline?: number;
    localPath?: string;
  }) => ipcRenderer.invoke('works:create', data),
  deleteWork: (id: number) => ipcRenderer.invoke('works:delete', id),

  // files
  getFilesByWork: (workId: number) =>
    ipcRenderer.invoke('files:getByWork', workId),
  getFileById: (id: number) => ipcRenderer.invoke('files:getById', id),
  attachFiles: (workId: number) =>
    ipcRenderer.invoke('files:attach', workId),
  deleteFile: (id: number) => ipcRenderer.invoke('files:delete', id),

  // links
  getLinksByWork: (workId: number) =>
    ipcRenderer.invoke('links:getByWork', workId),
  getLinkById: (id: number) => ipcRenderer.invoke('links:getById', id),
  createLink: (data: {
    workId: number;
    title: string;
    url: string;
    description?: string;
  }) => ipcRenderer.invoke('links:create', data),
  deleteLink: (id: number) => ipcRenderer.invoke('links:delete', id),
  openLink: (url: string) => ipcRenderer.invoke('links:open', url),

  // filesystem
  selectFolder: () => ipcRenderer.invoke('fs:selectFolder'),
  scanFolder: (folderPath: string) =>
    ipcRenderer.invoke('fs:scanFolder', folderPath),
  readFirstLines: (filePath: string, lines?: number) =>
    ipcRenderer.invoke('fs:readFirstLines', filePath, lines),
  openPath: (targetPath: string) =>
    ipcRenderer.invoke('fs:openPath', targetPath),
  getFileStats: (filePath: string) =>
    ipcRenderer.invoke('fs:getFileStats', filePath),
});
