import { ipcMain } from "electron"
import { db } from "../../db"
import { works } from "../../db/schema/works"
import { and, eq } from "drizzle-orm"

export const registerWorksIpc = () => {
  // работы без dummy и конспектов
  ipcMain.handle('works:getBySubject', (_, subjectId: number) => {
    return db.select().from(works).where(and(
      eq(works.subjectId, subjectId),
      eq(works.isDummy, false),
      eq(works.type, 'work'),
    )).all();
  });

  // конспекты
  ipcMain.handle('works:getNotesBySubject', (_, subjectId: number) => {
    return db.select().from(works).where(and(
      eq(works.subjectId, subjectId),
      eq(works.isDummy, false),
      eq(works.type, 'notes'),
    )).all();
  });

  // dummy
  ipcMain.handle('works:getDummy', (_, subjectId: number) => {
    return db.select().from(works).where(and(
      eq(works.subjectId, subjectId),
      eq(works.isDummy, true),
    )).all();
  });

  ipcMain.handle('works:getById', (_, id: number) => {
    return db.select().from(works).where(eq(works.id, id)).get();
  });

  ipcMain.handle('works:create', (_, data: {
    subjectId: number;
    title: string;
    type: 'work' | 'note';
    deadline?: number;
    localPath?: string;
  }) => {
    return db.insert(works).values({
      ...data,
      deadline: data.deadline ? new Date(data.deadline) : null,
      isDummy: false,
    }).returning().get();
  })

  ipcMain.handle('works:delete', (_, id: number) => {
    const work = db.select().from(works).where(eq(works.id, id)).get();

    if (!work) throw new Error('Work not found');
    if (work.isDummy) throw new Error('Cannot delete dummy work');

    db.delete(works).where(eq(works.id, id)).run();
  })
};
