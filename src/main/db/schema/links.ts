import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { works } from "./works";
import { sql } from "drizzle-orm";

export const links = sqliteTable('links', {
  id: integer().primaryKey(),
  workId: integer().notNull().references(() => works.id, { onDelete: 'cascade' }),
  title: text().notNull(),
  url: text().notNull(),
  description: text(),
  createdAt: integer({ mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});
