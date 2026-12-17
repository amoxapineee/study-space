import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

/** Предметы; isDummy помечает скрытый предмет для раздела "Общие работы". */
export const subjects = sqliteTable('subjects', {
  id: integer().primaryKey(),
  title: text().notNull(),
  teacher: text(),
  semester: text(),
  isDummy: integer({ mode: 'boolean' }).notNull().default(false),
});
