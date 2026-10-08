import { ipcMain } from "electron"
import fs from 'fs'

export const registerFilesIPC = () => {
  ipcMain.handle('files:scan', (_, folderPath: string) => {
    try {
      const items = fs.readdirSync(folderPath, { withFileTypes: true });
      return items.map(item => ({
        name: item.name,
        isDirectory: item.isDirectory(),
        path: item.name
      }));
    } catch (e) {
      return [];
    }
  })
}
