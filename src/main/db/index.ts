import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { migrate } from 'drizzle-orm/node-sqlite/migrator';
import { app } from 'electron';
import path from 'node:path';

const dbPath = path.join(app.getPath('userData'), 'sqlite.db');
const sqlite = new DatabaseSync(dbPath);

export const db = drizzle({ client: sqlite });

const migrationsFolder = app.isPackaged
  ? path.join(process.resourcesPath, 'drizzle')
  : path.join(app.getAppPath(), 'drizzle');

/**
 * Применяет миграции. Внешние ключи на время выключаются:
 * пересборка таблицы works через DROP TABLE иначе каскадно удалит файлы и ссылки.
 */
export const runMigrations = () => {
  sqlite.exec('PRAGMA foreign_keys = OFF');
  try {
    migrate(db, { migrationsFolder });
  } finally {
    sqlite.exec('PRAGMA foreign_keys = ON');
  }
};
