import { ipcMain } from "electron";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { subjects } from "../../db/schema/subjects";
import { works } from "../../db/schema/works";

export const registerSubjectsIpc = () => {
  ipcMain.handle('subjects:getAll', () => {
    return db.select().from(subjects).all();
  });

  ipcMain.handle('subjects:getById', (_, id: number) => {
    return db.select().from(subjects).where(eq(subjects.id, id)).all();
  });

  ipcMain.handle('subjects:create', (_, data: {
    title: string;
    teacher?: string;
    semester?: string;
    color?: string;
  }) => {
    return db.transaction((tx) => {
      const subject = tx.insert(subjects).values({
        isDummy: false,
        ...data,
      }).returning().get();

      tx.insert(works).values({
        subjectId: subject.id,
        title: 'Несортированное',
        type: 'work',
        isDummy: true,
      }).run();

      return subject;
    });
  });

  ipcMain.handle('subjects:delete', (_, id: number) => {
    const subject = db.select().from(subjects).where(eq(subjects.id, id)).get();

    if (!subject) throw new Error('Subject not found');
    if (subject.isDummy) throw new Error('Cannot delete dummy subject');

    db.delete(subjects).where(eq(subjects.id, id)).run();
  });
};
