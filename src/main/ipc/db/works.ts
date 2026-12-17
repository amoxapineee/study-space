import { ipcMain } from 'electron';
import { db } from '../../db';
import { works } from '../../db/schema/works';
import { and, eq } from 'drizzle-orm';
import {
  normalizeDeadline,
  normalizeGrade,
  normalizeStatus,
  requireText,
} from '../../validation';

/** IPC для работ: списки, dummy-работа, CRUD и редактирование метаданных. */
export const registerWorksIpc = () => {
  // Обычные работы предмета без скрытой dummy-работы.
  ipcMain.handle('works:getBySubject', (_, subjectId: number) => {
    return db
      .select()
      .from(works)
      .where(and(eq(works.subjectId, subjectId), eq(works.isDummy, false)))
      .all();
  });

  // Dummy-работу можно получить только по предмету; она показывается как общие материалы.
  ipcMain.handle('works:getDummy', (_, subjectId: number) => {
    return db
      .select()
      .from(works)
      .where(and(eq(works.subjectId, subjectId), eq(works.isDummy, true)))
      .get();
  });

  ipcMain.handle('works:getById', (_, id: number) => {
    return db.select().from(works).where(eq(works.id, id)).get();
  });

  ipcMain.handle(
    'works:create',
    (
      _,
      data: {
        subjectId: number;
        title: string;
        deadline?: number;
        localPath?: string;
      },
    ) => {
      return db
        .insert(works)
        .values({
          subjectId: data.subjectId,
          title: requireText(data.title, 'Название работы'),
          deadline: normalizeDeadline(data.deadline),
          localPath: data.localPath,
          isDummy: false,
        })
        .returning()
        .get();
    },
  );

  ipcMain.handle('works:delete', (_, id: number) => {
    const work = db.select().from(works).where(eq(works.id, id)).get();

    if (!work) throw new Error('Work not found');
    // Dummy-работу удалять нельзя.
    if (work.isDummy) throw new Error('Cannot delete dummy work');

    db.delete(works).where(eq(works.id, id)).run();
  });

  ipcMain.handle(
    'works:update',
    (
      _,
      id: number,
      data: {
        title: string;
        status?: 'in_progress' | 'done' | null;
        grade?: number | null;
        deadline?: number | null;
        localPath?: string | null;
      },
    ) => {
      const work = db.select().from(works).where(eq(works.id, id)).get();
      if (!work) throw new Error('Work not found');
      // Метаданные dummy-работы тоже не редактируются.
      if (work.isDummy) throw new Error('Cannot update dummy work');

      return db
        .update(works)
        .set({
          title: requireText(data.title, 'Название работы'),
          status: normalizeStatus(data.status),
          grade: normalizeGrade(data.grade),
          deadline: normalizeDeadline(data.deadline),
          localPath: data.localPath ?? null,
        })
        .where(eq(works.id, id))
        .returning()
        .get();
    },
  );
};
