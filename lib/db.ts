import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'timetracker.db');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma('journal_mode = WAL');
    _db.pragma('foreign_keys = ON');
    initSchema(_db);
  }
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      start_time INTEGER NOT NULL,
      end_time INTEGER,
      note TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);
}

export const CATEGORIES = [
  'Klussen',
  'Werk',
  'Taken in huis',
  'Slaap',
  'Pauze',
  'Onderzoek/Kopen Klussen',
] as const;

export type Category = typeof CATEGORIES[number];

export interface Entry {
  id: number;
  category: string;
  start_time: number;
  end_time: number | null;
  note: string | null;
  created_at: number;
  updated_at: number;
}
