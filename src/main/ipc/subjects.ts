import { ipcMain } from "electron";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { subjects } from "../db/schema/subjects";

export const registerSubjectsIpc = () => {
  ipcMain.handle('subjects:getAll', () => {
    return db.select().from(subjects).all();
  });

  ipcMain.handle('subjects:getById', (_, id: number) => {
    return db.select().from(subjects).where(eq(subjects.id, id)).get();
  });

  ipcMain.handle('subjects:create', (_, data) => {
    return db.insert(subjects).values(data).returning().get();
  });

  ipcMain.handle('subjects:delete', (_, id: number) => {
    db.delete(subjects).where(eq(subjects.id, id)).run();
  });
};
