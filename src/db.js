import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export function openDb(file = process.env.DB_FILE || fileURLToPath(new URL('../data/salon.db', import.meta.url))) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS bookings(
    id INTEGER PRIMARY KEY, reference TEXT UNIQUE NOT NULL, service TEXT NOT NULL, service_name TEXT NOT NULL,
    stylist TEXT NOT NULL, date TEXT NOT NULL, start INTEGER NOT NULL, finish INTEGER NOT NULL,
    name TEXT NOT NULL, phone TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','cancelled')),
    created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  CREATE INDEX IF NOT EXISTS bookings_day ON bookings(date, stylist);
  CREATE TABLE IF NOT EXISTS enquiries(
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, message TEXT NOT NULL,
    created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);`);
  return db;
}
