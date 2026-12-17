import { ipcMain } from 'electron';
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { subjects } from '../../db/schema/subjects';
import { works } from '../../db/schema/works';
import { requireText } from '../../validation';

/** IPC для предметов: чтение, создание с dummy-работой, изменение и удаление. */
export const registerSubjectsIpc = () => {
  ipcMain.handle('subjects:getAll', () => {
    return db.select().from(subjects).all();
  });

  ipcMain.handle(
    'subjects:create',
    (
      _,
      data: {
        title: string;
        teacher?: string;
        semester?: string;
      },
    ) => {
      // Предмет и его dummy-работа создаются вместе, чтобы не оставить предмет без общих материалов.
      return db.transaction((tx) => {
        const subject = tx
          .insert(subjects)
          .values({
            title: requireText(data.title, 'Название предмета'),
            teacher: data.teacher,
            semester: data.semester,
            isDummy: false,
          })
          .returning()
          .get();

        tx.insert(works)
          .values({
            subjectId: subject.id,
            title: 'Несортированное',
            isDummy: true,
          })
          .run();

        return subject;
      });
    },
  );

  ipcMain.handle('subjects:delete', (_, id: number) => {
    const subject = db.select().from(subjects).where(eq(subjects.id, id)).get();

    if (!subject) throw new Error('Subject not found');
    if (subject.isDummy) throw new Error('Cannot delete dummy subject');

    // Работы, файлы и ссылки удаляются каскадно через внешние ключи.
    db.delete(subjects).where(eq(subjects.id, id)).run();
  });

  ipcMain.handle(
    'subjects:update',
    (
      _,
      id: number,
      data: {
        title: string;
        teacher?: string | null;
        semester?: string | null;
      },
    ) => {
      const subject = db
        .select()
        .from(subjects)
        .where(eq(subjects.id, id))
        .get();
      if (!subject) throw new Error('Subject not found');
      // Скрытый предмет общих материалов нельзя переименовать из IPC.
      if (subject.isDummy) throw new Error('Cannot update dummy subject');

      return db
        .update(subjects)
        .set({
          title: requireText(data.title, 'Название предмета'),
          teacher: data.teacher,
          semester: data.semester,
        })
        .where(eq(subjects.id, id))
        .returning()
        .get();
    },
  );
};
