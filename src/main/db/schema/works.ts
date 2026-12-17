import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { subjects } from './subjects';

/** Работы предметов; isDummy помечает работу для "Общих материалов". */
export const works = sqliteTable(
  'works',
  {
    id: integer().primaryKey(),
    subjectId: integer()
      .notNull()
      .references(() => subjects.id, { onDelete: 'cascade' }),
    title: text().notNull(),
    status: text(),
    deadline: integer({ mode: 'timestamp_ms' }),
    grade: integer(),
    localPath: text(),
    isDummy: integer({ mode: 'boolean' }).notNull().default(false),
  },
  (table) => [
    check(
      'works_status_check',
      sql`${table.status} IN ('in_progress', 'done')`,
    ),
  ],
);
