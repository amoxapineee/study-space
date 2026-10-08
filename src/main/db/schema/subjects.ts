import { sql } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const subjects = sqliteTable('subjects', {
  id: integer().primaryKey(),
  name: text().notNull(),
  teacher: text(),
  semester: text(),
  color: text().default('#FDFFF5'),
  localPath: text(),
  createdAt: text().default(sql`(current_timestamp)`),
});
