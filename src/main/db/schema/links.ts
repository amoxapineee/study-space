import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { works } from './works';

/** Ссылки, привязанные к работе. */
export const links = sqliteTable('links', {
  id: integer().primaryKey(),
  workId: integer()
    .notNull()
    .references(() => works.id, { onDelete: 'cascade' }),
  title: text().notNull(),
  url: text().notNull(),
  description: text(),
});
