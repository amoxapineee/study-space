import { eq } from 'drizzle-orm';
import { db } from '.';
import { subjects } from './schema/subjects';
import { works } from './schema/works';

/**
 * Создаёт скрытые сущности для общих разделов.
 * Предмет показывается как "Общие работы", его dummy-работа - как "Общие материалы".
 */
export const createDummyIfNotExist = () => {
  const dummySubject = db
    .select()
    .from(subjects)
    .where(eq(subjects.isDummy, true))
    .get();

  if (dummySubject) return;

  db.transaction((tx) => {
    const subject = tx
      .insert(subjects)
      .values({
        title: 'Несортированное',
        isDummy: true,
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
  });
};
