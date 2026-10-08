import { DatabaseSync } from 'node:sqlite'
import { drizzle } from 'drizzle-orm/node-sqlite';
import { app } from 'electron';
import path from 'path';

const dbPath = path.join(app.getPath('userData'), 'sqlite.db')
const sqlite = new DatabaseSync('sqlite.db');

export const db = drizzle({ client: sqlite });
