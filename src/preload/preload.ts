import { contextBridge, ipcRenderer } from 'electron';

/**
 * Публикует безопасный мост window.api.
 * Каждый метод - тонкая обёртка над IPC, без доступа к Node.js и базе.
 */
contextBridge.exposeInMainWorld('api', {
  getSubjects: () => ipcRenderer.invoke('subjects:getAll'),
  createSubject: (data: {
    title: string;
    teacher?: string;
    semester?: string;
  }) => ipcRenderer.invoke('subjects:create', data),
  updateSubject: (
    id: number,
    data: { title: string; teacher?: string | null; semester?: string | null },
  ) => ipcRenderer.invoke('subjects:update', id, data),
  deleteSubject: (id: number) => ipcRenderer.invoke('subjects:delete', id),

  getWorksBySubject: (subjectId: number) =>
    ipcRenderer.invoke('works:getBySubject', subjectId),
  getDummyWork: (subjectId: number) =>
    ipcRenderer.invoke('works:getDummy', subjectId),
  getWorkById: (id: number) => ipcRenderer.invoke('works:getById', id),
  createWork: (data: {
    subjectId: number;
    title: string;
    deadline?: number;
    localPath?: string;
  }) => ipcRenderer.invoke('works:create', data),
  updateWork: (
    id: number,
    data: {
      title: string;
      status?: 'in_progress' | 'done' | null;
      grade?: number | null;
      deadline?: number | null;
      localPath?: string | null;
    },
  ) => ipcRenderer.invoke('works:update', id, data),
  deleteWork: (id: number) => ipcRenderer.invoke('works:delete', id),

  getFilesByWork: (workId: number) =>
    ipcRenderer.invoke('files:getByWork', workId),
  attachFiles: (workId: number) => ipcRenderer.invoke('files:attach', workId),
  deleteFile: (id: number) => ipcRenderer.invoke('files:delete', id),

  getLinksByWork: (workId: number) =>
    ipcRenderer.invoke('links:getByWork', workId),
  createLink: (data: {
    workId: number;
    title: string;
    url: string;
    description?: string;
  }) => ipcRenderer.invoke('links:create', data),
  updateLink: (
    id: number,
    data: { title: string; url: string; description?: string | null },
  ) => ipcRenderer.invoke('links:update', id, data),
  deleteLink: (id: number) => ipcRenderer.invoke('links:delete', id),
  openLink: (url: string) => ipcRenderer.invoke('links:open', url),

  getAnalytics: () => ipcRenderer.invoke('analytics:get'),

  selectFolder: () => ipcRenderer.invoke('fs:selectFolder'),
  scanFolder: (folderPath: string) =>
    ipcRenderer.invoke('fs:scanFolder', folderPath),
  readFirstLines: (filePath: string, lines?: number) =>
    ipcRenderer.invoke('fs:readFirstLines', filePath, lines),
  openPath: (targetPath: string) =>
    ipcRenderer.invoke('fs:openPath', targetPath),
  showItemInFolder: (targetPath: string) =>
    ipcRenderer.invoke('fs:showItemInFolder', targetPath),
});
