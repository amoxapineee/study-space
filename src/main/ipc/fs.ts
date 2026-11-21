import { dialog, ipcMain, shell } from "electron"
import fs from 'fs'
import path from "path";
import { createInterface, Interface } from "readline";

export const registerFsIpc = () => {
  ipcMain.handle('fs:selectFolder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return result.filePaths[0];
  });

  ipcMain.handle('fs:scanFolder', (_, folderPath: string) => {
    try {
      const items = fs.readdirSync(folderPath, { withFileTypes: true });
      return items.map(item => ({
        name: item.name,
        isDirectory: item.isDirectory(),
        path: path.join(folderPath, item.name),
      }));
    } catch (e) {
      return [];
    }
  });

  ipcMain.handle('fs:readFirstLines', async (_, filePath: string, lines = 10) => {
    try {
      const fileStream = fs.createReadStream(filePath);
      const rl = createInterface({
        input: fileStream,
        crlfDelay: Infinity
      });

      const content = [];
      let count = 0;

      for await (const line of rl) {
        content.push(line + '\n');
        count++;

        if (count >= lines) {
          rl.close();
          fileStream.destroy();
          break;
        }
      }

      return { success: true, content: content };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });

  // открыть файл в системной программе или каталог в проводнике
  ipcMain.handle('fs:openPath', async (_, targetPath: string) => {
    try {
      const error = await shell.openPath(targetPath);
      if (error) return { success: false, error };
      return { success: true };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });

  ipcMain.handle('fs:getFileStats', (_, filePath: string) => {
    try {
      const stats = fs.statSync(filePath);
      return {
        success: true,
        size: stats.size,
        modifiedTime: stats.mtime
      };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  })
}
