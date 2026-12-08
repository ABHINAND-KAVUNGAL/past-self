import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

// Maintain a single database instance in globalThis across Next.js HMR reloads
const globalForDb = globalThis as unknown as {
  pastSelfDb?: DatabaseSync;
};

function initDatabase(): DatabaseSync {
  const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'past_self.db');
  const db = new DatabaseSync(dbPath);

  // Enable foreign keys and WAL mode for high concurrency
  db.exec('PRAGMA busy_timeout = 10000;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  // Auto-run schema migrations
  const schemaPath = path.join(process.cwd(), 'src/lib/db/schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    db.exec(schemaSql);
  }

  return db;
}

function getDb(): DatabaseSync {
  return globalForDb.pastSelfDb ??= initDatabase();
}

// Defer initialization until a query is actually executed.
export const db = new Proxy({} as DatabaseSync, {
  get(_target, key) {
    const instance = getDb();
    const value = Reflect.get(instance, key, instance);
    return typeof value === 'function' ? value.bind(instance) : value;
  }
});

export function queryAll<T = any>(sql: string, params: any[] = []): T[] {
  const stmt = db.prepare(sql);
  return stmt.all(...params) as T[];
}

export function queryOne<T = any>(sql: string, params: any[] = []): T | undefined {
  const stmt = db.prepare(sql);
  const result = stmt.get(...params);
  return result as T | undefined;
}

export function execute(sql: string, params: any[] = []): { changes: number; lastInsertRowid: number | bigint } {
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

export function transaction<T>(fn: () => T): T {
  db.exec('BEGIN TRANSACTION');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
