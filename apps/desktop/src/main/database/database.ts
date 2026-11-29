import Database from 'better-sqlite3'
import { app } from 'electron'
import { mkdirSync, readFileSync } from 'node:fs'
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

function runMigrations(database: Database.Database): void {
  const currentVersion = database.pragma('user_version', {
    simple: true
  }) as number

  if (currentVersion < 1) {
    const migrationPath = join(
      app.getAppPath(),
      'src',
      'main',
      'database',
      'migrations',
      '001_create_document_tables.sql'
    )

    const migration = readFileSync(migrationPath, 'utf-8')

    database.transaction(() => {
      database.exec(migration)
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
