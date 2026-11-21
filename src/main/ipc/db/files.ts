import { dialog, ipcMain } from "electron"
import path from "path"
import { db } from "../../db"
import { eq } from "drizzle-orm"
import { files } from "../../db/schema/files"

export const registerFilesIpc = () => {
  ipcMain.handle('files:getByWork', (_, workId: number) => {
    return db.select().from(files).where(eq(files.workID, workId)).all();
  });

  ipcMain.handle('files:getById', (_, id: number) => {
    return db.select().from(files).where(eq(files.id, id)).all();
  });

  ipcMain.handle('files:attach', async (_, workId: number) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
    });

    if (result.canceled) return [];

    const created = [];
    for (const srcPath of result.filePaths) {
      const file = db.insert(files).values({
        workID: workId,
        filename: path.basename(srcPath),
        filePath: srcPath,
      }).returning().get();
      created.push(file);
    }

    return created;
  });

  ipcMain.handle('files:delete', (_, id: number) => {
    db.delete(files).where(eq(files.id, id)).run();
  })
}
