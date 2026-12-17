import { ipcMain } from 'electron';
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { subjects } from '../../db/schema/subjects';
import { works } from '../../db/schema/works';

/**
 * Считает аналитику по не-dummy предметам и работам.
 * renderer получает готовые числа, а затем сам фильтрует их по выбранному предмету.
 */
export const registerAnalyticsIpc = () => {
  ipcMain.handle('analytics:get', () => {
    const now = Date.now();
    const subjectRows = db
      .select()
      .from(subjects)
      .where(eq(subjects.isDummy, false))
      .all();
    const workRows = db
      .select()
      .from(works)
      .where(eq(works.isDummy, false))
      .all();

    const titleById = new Map(subjectRows.map((s) => [s.id, s.title]));

    const perSubject = subjectRows.map((subject) => {
      const own = workRows.filter((work) => work.subjectId === subject.id);
      const done = own.filter((work) => work.status === 'done').length;
      const overdue = own.filter(
        (work) =>
          work.deadline &&
          work.deadline.getTime() < now &&
          work.status !== 'done',
      ).length;
      const totalGrade = own.reduce((sum, work) => sum + (work.grade ?? 0), 0);

      return {
        id: subject.id,
        title: subject.title,
        works: own.length,
        done,
        remaining: own.length - done,
        overdue,
        totalGrade,
      };
    });

    // Для блока "Ближайшие дедлайны" берём только незавершённые работы со сроком.
    const deadlines = workRows
      .filter((work) => work.deadline && work.status !== 'done')
      .map((work) => ({
        id: work.id,
        title: work.title,
        subjectId: work.subjectId,
        subjectTitle: titleById.get(work.subjectId) ?? '',
        deadline: work.deadline as Date,
      }))
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime());

    // Полный список работ для подробного просмотра выбранного предмета.
    const workList = workRows
      .map((work) => ({
        id: work.id,
        subjectId: work.subjectId,
        title: work.title,
        status: work.status,
        deadline: work.deadline,
        grade: work.grade,
      }))
      .sort(
        (a, b) =>
          (a.deadline?.getTime() ?? Infinity) -
            (b.deadline?.getTime() ?? Infinity) ||
          a.title.localeCompare(b.title, 'ru'),
      );

    return {
      totals: {
        subjects: subjectRows.length,
        works: workRows.length,
        done: workRows.filter((work) => work.status === 'done').length,
        remaining: workRows.filter((work) => work.status !== 'done').length,
        overdue: workRows.filter(
          (work) =>
            work.deadline &&
            work.deadline.getTime() < now &&
            work.status !== 'done',
        ).length,
      },
      subjects: perSubject,
      deadlines,
      works: workList,
    };
  });
};
