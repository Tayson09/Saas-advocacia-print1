import { randomUUID } from 'node:crypto';
import { getDatabase } from '../database';

export type SyncOperation = 'UPLOAD' | 'DELETE_REMOTE';
export type SyncQueueStatus = 'PENDING' | 'PROCESSING' | 'FAILED' | 'COMPLETED';

export interface CreateSyncQueueData {
  operation: SyncOperation;
  localDocumentId: string;
  payload?: string | null;
}

export interface UpdateSyncQueueData {
  status?: SyncQueueStatus;
  lastError?: string | null;
}

export interface SyncQueueItem {
  operationId: string;
  operation: SyncOperation;
  localDocumentId: string;
  payload: string | null;
  status: SyncQueueStatus;
  attempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

interface SyncQueueRow {
  operation_id: string;
  operation: SyncOperation;
  local_document_id: string;
  payload: string | null;
  status: SyncQueueStatus;
  attempts: number;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export const SyncQueueRepository = {
  create(data: CreateSyncQueueData): SyncQueueItem {
    const db = getDatabase();

    const now = new Date().toISOString();
    const operationId = randomUUID();

    const item: SyncQueueItem = {
      operationId,
      operation: data.operation,
      localDocumentId: data.localDocumentId,
      payload: data.payload ?? null,
      status: 'PENDING',
      attempts: 0,
      lastError: null,
      createdAt: now,
      updatedAt: now
    };

    const statement = db.prepare(`
      INSERT INTO sync_queue (
        operation_id,
        operation,
        local_document_id,
        payload,
        status,
        attempts,
        last_error,
        created_at,
        updated_at
      )
      VALUES (
        @operationId,
        @operation,
        @localDocumentId,
        @payload,
        @status,
        @attempts,
        @lastError,
        @createdAt,
        @updatedAt
      )
    `);

    statement.run(item);

    return item;
  },

  findById(operationId: string): SyncQueueItem | null {
    const db = getDatabase();

    const row = db
      .prepare(
        `
      SELECT *
      FROM sync_queue
      WHERE operation_id = ?
    `
      )
      .get(operationId) as SyncQueueRow | undefined;

    if (!row) return null;

    return this.mapRow(row);
  },

  findByDocumentId(localDocumentId: string): SyncQueueItem[] {
    const db = getDatabase();

    const rows = db
      .prepare(
        `
      SELECT *
      FROM sync_queue
      WHERE local_document_id = ?
      ORDER BY created_at ASC
    `
      )
      .all(localDocumentId) as SyncQueueRow[];

    return rows.map((row) => this.mapRow(row));
  },

  findPending(limit = 20): SyncQueueItem[] {
    const db = getDatabase();

    const rows = db
      .prepare(
        `
      SELECT *
      FROM sync_queue
      WHERE status IN ('PENDING', 'FAILED')
      ORDER BY created_at ASC
      LIMIT ?
    `
      )
      .all(limit) as SyncQueueRow[];

    return rows.map((row) => this.mapRow(row));
  },

  update(operationId: string, data: UpdateSyncQueueData): SyncQueueItem | null {
    const db = getDatabase();

    const entries = Object.entries(data).filter(([, value]) => value !== undefined);

    if (entries.length === 0) {
      return this.findById(operationId);
    }

    const columnMap: Record<keyof UpdateSyncQueueData, string> = {
      status: 'status',
      lastError: 'last_error'
    };

    const assignments = entries.map(
      ([key]) => `${columnMap[key as keyof UpdateSyncQueueData]} = @${key}`
    );

    const values: Record<string, unknown> = {};

    for (const [key, value] of entries) {
      values[key] = value;
    }

    const statement = db.prepare(`
      UPDATE sync_queue
      SET
        ${assignments.join(', ')},
        updated_at = @updatedAt
      WHERE operation_id = @operationId
    `);

    statement.run({
      ...values,
      operationId,
      updatedAt: new Date().toISOString()
    });

    return this.findById(operationId);
  },

  incrementAttempts(operationId: string): SyncQueueItem | null {
    const db = getDatabase();

    db.prepare(
      `
      UPDATE sync_queue
      SET
        attempts = attempts + 1,
        updated_at = @updatedAt
      WHERE operation_id = @operationId
    `
    ).run({
      operationId,
      updatedAt: new Date().toISOString()
    });

    return this.findById(operationId);
  },

  delete(operationId: string): boolean {
    const db = getDatabase();

    const result = db
      .prepare(
        `
      DELETE FROM sync_queue
      WHERE operation_id = ?
    `
      )
      .run(operationId);

    return result.changes > 0;
  },

  deleteByDocumentId(localDocumentId: string): number {
    const db = getDatabase();

    const result = db
      .prepare(
        `
      DELETE FROM sync_queue
      WHERE local_document_id = ?
    `
      )
      .run(localDocumentId);

    return result.changes;
  },

  mapRow(row: SyncQueueRow): SyncQueueItem {
    return {
      operationId: row.operation_id,
      operation: row.operation,
      localDocumentId: row.local_document_id,
      payload: row.payload,
      status: row.status,
      attempts: row.attempts,
      lastError: row.last_error,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
};
