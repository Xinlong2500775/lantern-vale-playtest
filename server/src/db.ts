import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

// Store the database file in server/data/
const dataDir = path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, "lantern.db"));

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS studios (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS playtests (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    studio_id         INTEGER NOT NULL REFERENCES studios(id),
    title             TEXT NOT NULL,
    research_question TEXT NOT NULL,
    join_code         TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS playtest_members (
    playtest_id INTEGER NOT NULL REFERENCES playtests(id),
    user_id     INTEGER NOT NULL REFERENCES users(id),
    role        TEXT NOT NULL CHECK (role IN ('researcher', 'observer', 'player')),
    PRIMARY KEY (playtest_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    playtest_id      INTEGER NOT NULL REFERENCES playtests(id),
    player_id        INTEGER NOT NULL REFERENCES users(id),
    recording_status TEXT NOT NULL DEFAULT 'idle'
                     CHECK (recording_status IN ('idle', 'recording', 'stopped')),
    stream_status    TEXT NOT NULL DEFAULT 'offline'
                     CHECK (stream_status IN ('offline', 'live', 'dropped')),
    started_at       TEXT,
    ended_at         TEXT
  );
`);