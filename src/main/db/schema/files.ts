import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { works } from "./works";
import { sql } from "drizzle-orm";

export const files = sqliteTable('files', {
  id: integer().primaryKey(),
  workID: integer().notNull().references(() => works.id, { onDelete: 'cascade' }),
  filename: text().notNull(),
  filePath: text().notNull(),
  createdAt: integer({ mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
});
