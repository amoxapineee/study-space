import { ipcMain, shell } from 'electron';
import { db } from '../../db';
import { links } from '../../db/schema/links';
import { eq } from 'drizzle-orm';
import { requireText } from '../../validation';

/** IPC для ссылок: CRUD и открытие URL во внешнем браузере. */
export const registerLinksIpc = () => {
  ipcMain.handle('links:getByWork', (_, workId: number) => {
    return db.select().from(links).where(eq(links.workId, workId)).all();
  });

  ipcMain.handle(
    'links:create',
    (
      _,
      data: {
        workId: number;
        title: string;
        url: string;
        description?: string;
      },
    ) => {
      assertHttpUrl(data.url);

      return db
        .insert(links)
        .values({
          workId: data.workId,
          title: requireText(data.title, 'Название ссылки'),
          url: data.url,
          description: data.description,
        })
        .returning()
        .get();
    },
  );

  ipcMain.handle(
    'links:update',
    (
      _,
      id: number,
      data: {
        title: string;
        url: string;
        description?: string | null;
      },
    ) => {
      assertHttpUrl(data.url);

      const updated = db
        .update(links)
        .set({
          title: requireText(data.title, 'Название ссылки'),
          url: data.url,
          description: data.description ?? null,
        })
        .where(eq(links.id, id))
        .returning()
        .get();

      if (!updated) throw new Error('Link not found');
      return updated;
    },
  );

  ipcMain.handle('links:delete', (_, id: number) => {
    db.delete(links).where(eq(links.id, id)).run();
  });

  ipcMain.handle('links:open', async (_, url: string) => {
    try {
      assertHttpUrl(url);
      await shell.openExternal(url);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });
};

/** Разрешает только URL с протоколом http или https. */
function assertHttpUrl(raw: string) {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(raw);
  } catch {
    throw new Error('Некорректный URL');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Разрешены только http/https');
  }
}
