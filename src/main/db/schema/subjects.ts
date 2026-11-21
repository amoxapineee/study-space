import { sql } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const subjects = sqliteTable('subjects', {
  id: integer().primaryKey(),
  title: text().notNull(),
  teacher: text(),
  semester: text(),
  color: text().default('#FDFFF5'),
  isDummy: integer({ mode: 'boolean' }).notNull().default(false),
  createdAt: integer({ mode: 'timestamp_ms' }) .default(sql`(unixepoch() * 1000)`),
});
