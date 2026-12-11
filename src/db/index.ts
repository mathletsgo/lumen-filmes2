import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";
import fs from "fs";
import os from "os";
import path from "path";

const INIT_SQL = `
  CREATE TABLE IF NOT EXISTS movie_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    movie_id TEXT NOT NULL UNIQUE,
    views INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS movie_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    movie_id TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT,
    author_name TEXT NOT NULL DEFAULT 'Anônimo',
    author_email TEXT NOT NULL DEFAULT 'anonimo@lumen.app',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS user_favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_email TEXT NOT NULL,
    media_id TEXT NOT NULL,
    media_type TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE UNIQUE INDEX IF NOT EXISTS user_media_unique
    ON user_favorites (user_email, media_id, media_type);
`;

function openDatabase(): Database.Database {
  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const localPath = path.resolve(process.cwd(), "sqlite.db");
  const dbPath = isServerless ? path.join(os.tmpdir(), "sqlite.db") : localPath;

  try {
    if (isServerless && !fs.existsSync(dbPath) && fs.existsSync(localPath)) {
      fs.copyFileSync(localPath, dbPath);
    }
    const instance = new Database(dbPath);
    if (!isServerless) {
      instance.pragma("journal_mode = WAL");
    }
    instance.exec(INIT_SQL);
    return instance;
  } catch (err) {
    console.error("Falha ao abrir SQLite em disco, usando fallback em memória:", err);
    const mem = new Database(":memory:");
    mem.exec(INIT_SQL);
    return mem;
  }
}

const sqlite = openDatabase();

export const db = drizzle(sqlite, { schema });
