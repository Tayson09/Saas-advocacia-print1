import { randomUUID } from 'node:crypto';
import { getDatabase } from '../database';

export type LocalDocumentSyncStatus = 'PENDING_UPLOAD' | 'SYNCED' | 'PENDING_DELETE';

export interface CreateLocalDocumentData {
  remoteId?: string | null;
  clientId: string;
  type: string;
  originalName: string;
  mimeType: string;
  size: number;
  localPath: string;
  checksum?: string | null;
  offlineAvailable?: boolean;
  syncStatus?: LocalDocumentSyncStatus;
}

export interface LocalDocument {
  localId: string;
  remoteId: string | null;
  clientId: string;
  type: string;
  originalName: string;
  mimeType: string;
  size: number;
  localPath: string;
  checksum: string | null;
  offlineAvailable: boolean;
  syncStatus: LocalDocumentSyncStatus;
  createdAt: string;
  updatedAt: string;
}

interface LocalDocumentRow {
  local_id: string;
  remote_id: string | null;
  client_id: string;
  type: string;
  original_name: string;
  mime_type: string;
  size: number;
  local_path: string;
  checksum: string | null;
  offline_available: number;
  sync_status: LocalDocumentSyncStatus;
  created_at: string;
  updated_at: string;
}

export interface UpdateLocalDocumentData {
  remoteId?: string | null;
  checksum?: string | null;
  offlineAvailable?: boolean;
  syncStatus?: LocalDocumentSyncStatus;
  localPath?: string;
}

export const LocalDocumentRepository = {
  create(data: CreateLocalDocumentData): LocalDocument {
    const db = getDatabase();

    const localId = randomUUID();
    const now = new Date().toISOString();

    const document: LocalDocument = {
      localId,
      remoteId: data.remoteId ?? null,
      clientId: data.clientId,
      type: data.type,
      originalName: data.originalName,
      mimeType: data.mimeType,
      size: data.size,
      localPath: data.localPath,
      checksum: data.checksum ?? null,
      offlineAvailable: data.offlineAvailable ?? true,
      syncStatus: data.syncStatus ?? 'PENDING_UPLOAD',
      createdAt: now,
      updatedAt: now
    };

    const statement = db.prepare(`
      INSERT INTO local_documents (
        local_id,
        remote_id,
        client_id,
        type,
        original_name,
        mime_type,
        size,
        local_path,
        checksum,
        offline_available,
        sync_status,
        created_at,
        updated_at
      )
      VALUES (
        @localId,
        @remoteId,
        @clientId,
        @type,
        @originalName,
        @mimeType,
        @size,
        @localPath,
        @checksum,
        @offlineAvailable,
        @syncStatus,
        @createdAt,
        @updatedAt
      )
    `);

    statement.run({
      ...document,
      offlineAvailable: document.offlineAvailable ? 1 : 0
    });

    return document;
  },

  findById(localId: string): LocalDocument | null {
    const db = getDatabase();

    const row = db
      .prepare(
        `
    SELECT *
    FROM local_documents
    WHERE local_id = ?
  `
      )
      .get(localId) as LocalDocumentRow | undefined;

    if (!row) {
      return null;
    }

    return {
      localId: row.local_id,
      remoteId: row.remote_id,
      clientId: row.client_id,
      type: row.type,
      originalName: row.original_name,
      mimeType: row.mime_type,
      size: row.size,
      localPath: row.local_path,
      checksum: row.checksum,
      offlineAvailable: Boolean(row.offline_available),
      syncStatus: row.sync_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  },

  findByClient(clientId: string): LocalDocument[] {
    const db = getDatabase();

    const rows = db
      .prepare(
        `
    SELECT *
    FROM local_documents
    WHERE client_id = ?
    ORDER BY created_at DESC
  `
      )
      .all(clientId) as LocalDocumentRow[];

    return rows.map((row) => ({
      localId: row.local_id,
      remoteId: row.remote_id,
      clientId: row.client_id,
      type: row.type,
      originalName: row.original_name,
      mimeType: row.mime_type,
      size: row.size,
      localPath: row.local_path,
      checksum: row.checksum,
      offlineAvailable: Boolean(row.offline_available),
      syncStatus: row.sync_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));
  },

  findByRemoteId(remoteId: string): LocalDocument | null {
    const db = getDatabase();

    const row = db
      .prepare(
        `
    SELECT *
    FROM local_documents
    WHERE remote_id = ?
  `
      )
      .get(remoteId) as LocalDocumentRow | undefined;

    if (!row) {
      return null;
    }

    return {
      localId: row.local_id,
      remoteId: row.remote_id,
      clientId: row.client_id,
      type: row.type,
      originalName: row.original_name,
      mimeType: row.mime_type,
      size: row.size,
      localPath: row.local_path,
      checksum: row.checksum,
      offlineAvailable: Boolean(row.offline_available),
      syncStatus: row.sync_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  },

  update(localId: string, data: UpdateLocalDocumentData): LocalDocument | null {
    const db = getDatabase();

    const columnMap: Record<keyof UpdateLocalDocumentData, string> = {
      remoteId: 'remote_id',
      checksum: 'checksum',
      offlineAvailable: 'offline_available',
      syncStatus: 'sync_status',
      localPath: 'local_path'
    };

    const entries = Object.entries(data).filter(([, value]) => value !== undefined);

    // Não há campos para atualizar.
    if (entries.length === 0) {
      return this.findById(localId);
    }

    const assignments = entries.map(
      ([key]) => `${columnMap[key as keyof UpdateLocalDocumentData]} = @${key}`
    );

    const values: Record<string, unknown> = {};

    for (const [key, value] of entries) {
      values[key] = key === 'offlineAvailable' ? (value ? 1 : 0) : value;
    }

    const now = new Date().toISOString();

    const statement = db.prepare(`
    UPDATE local_documents
    SET
      ${assignments.join(', ')},
      updated_at = @updatedAt
    WHERE local_id = @localId
  `);

    statement.run({
      ...values,
      localId,
      updatedAt: now
    });

    return this.findById(localId);
  },

  delete(localId: string): boolean {
    const db = getDatabase();

    const result = db.prepare(` DELETE FROM local_documents WHERE local_id = ? `).run(localId);

    return result.changes > 0;
  }
};
