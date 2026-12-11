import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";
import path from "path";

// Utilizando um caminho absoluto confiável no CWD do projeto
const sqlite = new Database(path.resolve(process.cwd(), "sqlite.db"));

// Enable WAL mode for better concurrency and auto-initialize tables if missing
sqlite.pragma("journal_mode = WAL");
sqlite.exec(`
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
`);

export const db = drizzle(sqlite, { schema });
