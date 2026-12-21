import Database from 'better-sqlite3'
import { app } from 'electron'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

type SQLiteDatabase = InstanceType<typeof Database>

let db: Database.Database | null = null

export function initializeDatabase(): void {
  if (db) {
    return
  }

  const databaseDirectory = join(app.getPath('userData'), 'database')

  mkdirSync(databaseDirectory, { recursive: true })

  const databasePath = join(databaseDirectory, 'verum.sqlite')

  db = new Database(databasePath)

  db.pragma('foreign_keys = ON')
  db.pragma('journal_mode = WAL')

  runMigrations(db)
}

const MIGRATION_001 = `
CREATE TABLE IF NOT EXISTS local_documents (
    local_id TEXT PRIMARY KEY,
    remote_id TEXT UNIQUE,
    client_id TEXT NOT NULL,
    type TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size INTEGER NOT NULL CHECK (size >= 0),
    local_path TEXT NOT NULL,
    checksum TEXT,
    offline_available INTEGER NOT NULL DEFAULT 0
        CHECK (offline_available IN (0, 1)),
    sync_status TEXT NOT NULL
        CHECK (sync_status IN ('PENDING_UPLOAD', 'SYNCED', 'PENDING_DELETE')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_local_documents_client ON local_documents(client_id);
CREATE INDEX IF NOT EXISTS idx_local_documents_sync_status ON local_documents(sync_status);
CREATE TABLE IF NOT EXISTS sync_queue (
    operation_id TEXT PRIMARY KEY,
    operation TEXT NOT NULL CHECK (operation IN ('UPLOAD', 'DELETE_REMOTE')),
    local_document_id TEXT NOT NULL,
    payload TEXT,
    status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'PROCESSING', 'FAILED', 'COMPLETED')),
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    last_error TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (local_document_id) REFERENCES local_documents(local_id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(status, created_at);
CREATE INDEX IF NOT EXISTS idx_sync_queue_document ON sync_queue(local_document_id);
`

function runMigrations(database: Database.Database): void {
  const currentVersion = database.pragma('user_version', { simple: true }) as number

  if (currentVersion < 1) {
    database.transaction(() => {
      database.exec(MIGRATION_001)
      database.pragma('user_version = 1')
    })()
  }
}

export function getDatabase(): SQLiteDatabase {
  if (!db) {
    throw new Error('Banco de dados não inicializado.')
  }

  return db
}
