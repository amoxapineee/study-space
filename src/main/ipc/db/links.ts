import { ipcMain, shell } from "electron";
import { db } from "../../db";
import { links } from "../../db/schema/links";
import { eq } from "drizzle-orm";

export const registerLinksIpc = () => {
  ipcMain.handle('links:getByWork', (_, workId: number) => {
    return db.select().from(links).where(eq(links.workId, workId)).all();
  });

  ipcMain.handle('links:getById', (_, id: number) => {
    return db.select().from(links).where(eq(links.id, id)).all();
  });

  ipcMain.handle('links:create', (_, data: {
    workId: number;
    title: string;
    url: string;
    description?: string;
  }) => {
    // валидация url
    try {
      const parsedUrl = new URL(data.url);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Only http/https allowed');
      }
    } catch {
      throw new Error('Invalid URL');
    }

    return db.insert(links).values(data).returning().get();
  });

  ipcMain.handle('links:delete', (_, id: number) => {
    db.delete(links).where(eq(links.id, id)).run();
  });

  // открыть ссылку в браузере
  ipcMain.handle('links:open', async (_, url: string) => {
    try {
      const parsedUrl = new URL(url);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return { success: false, error: 'Only http/https allowed' };
      }

      await shell.openExternal(url);
      return { success: true };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  })
};
