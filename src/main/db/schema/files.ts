import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { works } from './works';

/** Прикреплённые файлы работы; хранится абсолютный путь к оригиналу. */
export const files = sqliteTable('files', {
  id: integer().primaryKey(),
  workId: integer()
    .notNull()
    .references(() => works.id, { onDelete: 'cascade' }),
  filename: text().notNull(),
  filePath: text().notNull(),
});
