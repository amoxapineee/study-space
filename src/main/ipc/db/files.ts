import { dialog, ipcMain } from 'electron';
import path from 'path';
import { db } from '../../db';
import { eq } from 'drizzle-orm';
import { files } from '../../db/schema/files';

/** IPC для прикреплённых файлов: список, выбор через диалог и удаление записи. */
export const registerFilesIpc = () => {
  ipcMain.handle('files:getByWork', (_, workId: number) => {
    return db.select().from(files).where(eq(files.workId, workId)).all();
  });

  ipcMain.handle('files:attach', async (_, workId: number) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
    });

    if (result.canceled) return [];

    const created = [];
    // Транзакции здесь нет: при ошибке на одном из файлов предыдущие уже могут остаться в базе.
    // Сохраняем только путь и имя; сам файл остаётся на месте.
    for (const srcPath of result.filePaths) {
      const file = db
        .insert(files)
        .values({
          workId: workId,
          filename: path.basename(srcPath),
          filePath: srcPath,
        })
        .returning()
        .get();
      created.push(file);
    }

    return created;
  });

  ipcMain.handle('files:delete', (_, id: number) => {
    // Удаляется только строка базы, файл на диске не трогаем.
    db.delete(files).where(eq(files.id, id)).run();
  });
};
