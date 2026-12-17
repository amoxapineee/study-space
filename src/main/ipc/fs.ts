import { dialog, ipcMain, shell } from 'electron';
import fs from 'fs';
import path from 'path';

/** IPC для выбора папки, чтения файлов и системного открытия. */
export const registerFsIpc = () => {
  /** Показывает системный диалог выбора одной папки. */
  ipcMain.handle('fs:selectFolder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return result.filePaths[0];
  });

  /**
   * Читает один уровень папки.
   * Каталоги идут первыми, внутри групп - по названию с учётом чисел.
   */
  ipcMain.handle('fs:scanFolder', (_, folderPath: string) => {
    try {
      const items = fs.readdirSync(folderPath, { withFileTypes: true });
      return items
        .map((item) => ({
          name: item.name,
          isDirectory: item.isDirectory(),
          path: path.join(folderPath, item.name),
        }))
        .sort(
          (a, b) =>
            Number(b.isDirectory) - Number(a.isDirectory) ||
            a.name.localeCompare(b.name, 'ru', {
              numeric: true,
              sensitivity: 'base',
            }),
        );
    } catch {
      return [];
    }
  });

  ipcMain.handle(
    'fs:readFirstLines',
    async (_, filePath: string, lines = 10) => {
      try {
        const file = await fs.promises.open(filePath, 'r');

        try {
          const buffer = Buffer.alloc(128 * 1024);
          const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
          const chunk = buffer.subarray(0, bytesRead);

          // Нулевые байты в начале файла - простой признак бинарного содержимого.
          if (chunk.includes(0)) {
            return { success: false, binary: true };
          }

          const text = chunk.toString('utf8').replace(/^\uFEFF/, '');
          return {
            success: true,
            content: text.split(/\r?\n/).slice(0, lines).join('\n'),
          };
        } finally {
          await file.close();
        }
      } catch (err) {
        return { success: false, error: String(err) };
      }
    },
  );

  /** Открывает файл или папку программой по умолчанию. */
  ipcMain.handle('fs:openPath', async (_, targetPath: string) => {
    try {
      const error = await shell.openPath(targetPath);
      if (error) return { success: false, error };
      return { success: true };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });

  /** Показывает файл или папку в системном окне со списком файлов. */
  ipcMain.handle('fs:showItemInFolder', (_, targetPath: string) => {
    if (fs.existsSync(targetPath)) {
      shell.showItemInFolder(targetPath);
    }
  });
};
