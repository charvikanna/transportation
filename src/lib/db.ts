// SQLite keeps the whole database in one file: data/bus.db
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import type { Departure } from "./gtfs";
import type { Direction } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "bus.db");

export interface FeedInfo {
  lastChecked: Date;
  firstDay: string;
  lastDay: string;
}

export function saveDepartures(departures: Departure[], info: FeedInfo) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  // A transaction is all-or-nothing: if anything fails, the old data stays.
  db.transaction(() => {
    db.exec(`
      DROP TABLE IF EXISTS departures;
      DROP TABLE IF EXISTS feed_info;
      CREATE TABLE departures (
        id TEXT PRIMARY KEY,
        direction TEXT NOT NULL,    -- to-airport or to-ithaca
        provider TEXT NOT NULL,
        city_key TEXT NOT NULL,
        board_stops TEXT NOT NULL,  -- JSON list
        alight_stops TEXT NOT NULL, -- JSON list
        depart_time TEXT NOT NULL,  -- UTC, like 2026-12-20T14:00:00.000Z
        arrive_time TEXT NOT NULL
      );
      CREATE INDEX by_time ON departures (direction, depart_time);
      CREATE TABLE feed_info (
        last_checked TEXT NOT NULL,
        first_day TEXT NOT NULL,
        last_day TEXT NOT NULL
      );
    `);
    const insert = db.prepare(`
      INSERT INTO departures VALUES (@id, @direction, @provider, @cityKey,
        @boardStops, @alightStops, @departTime, @arriveTime)
    `);
    for (const d of departures) {
      insert.run({
        ...d,
        boardStops: JSON.stringify(d.boardStops),
        alightStops: JSON.stringify(d.alightStops),
      });
    }
    db.prepare("INSERT INTO feed_info VALUES (?, ?, ?)").run(
      info.lastChecked.toISOString(), info.firstDay, info.lastDay,
    );
  })();
  db.close();
}

// Returns null if `npm run refresh` has never been run.
function openForReading() {
  if (!fs.existsSync(DB_PATH)) return null;
  return new Database(DB_PATH, { readonly: true });
}

export function getFeedInfo(): FeedInfo | null {
  const db = openForReading();
  if (!db) return null;
  const row = db.prepare("SELECT * FROM feed_info").get() as
    | { last_checked: string; first_day: string; last_day: string }
    | undefined;
  db.close();
  if (!row) return null;
  return {
    lastChecked: new Date(row.last_checked),
    firstDay: row.first_day,
    lastDay: row.last_day,
  };
}

interface DepartureRow {
  id: string;
  direction: Direction;
  provider: string;
  city_key: string;
  board_stops: string;
  alight_stops: string;
  depart_time: string;
  arrive_time: string;
}

export function findDepartures(direction: Direction, from: Date, to: Date): Departure[] {
  const db = openForReading();
  if (!db) return [];
  const rows = db
    .prepare("SELECT * FROM departures WHERE direction = ? AND depart_time BETWEEN ? AND ?")
    .all(direction, from.toISOString(), to.toISOString()) as DepartureRow[];
  db.close();
  return rows.map((r) => ({
    id: r.id,
    direction: r.direction,
    provider: r.provider,
    cityKey: r.city_key,
    boardStops: JSON.parse(r.board_stops),
    alightStops: JSON.parse(r.alight_stops),
    departTime: r.depart_time,
    arriveTime: r.arrive_time,
  }));
}
