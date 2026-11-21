import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { subjects } from "./subjects";

export const works = sqliteTable('works', {
  id: integer().primaryKey(),
  subjectId: integer().notNull().references(() => subjects.id, { onDelete: 'cascade' }),
  title: text().notNull(),
  type: text().notNull(),
  status: text(),
  deadline: integer({ mode: 'timestamp_ms' }),
  grade: integer(),
  localPath: text(),
  isDummy: integer({ mode: 'boolean' }).notNull().default(false),
  createdAt: integer({ mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
}, (table) => [
  check('works_type_check', sql`${table.type} IN ('work', 'note', 'dummy')`),
  check('works_type_status', sql`${table.status} IN ('in_progress', 'done')`),
]);
