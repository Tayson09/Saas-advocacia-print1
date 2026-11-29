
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
        CHECK (
            sync_status IN (
                'PENDING_UPLOAD',
                'SYNCED',
                'PENDING_DELETE'
            )
        ),

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_local_documents_client
ON local_documents(client_id);

CREATE INDEX IF NOT EXISTS idx_local_documents_sync_status
ON local_documents(sync_status);


CREATE TABLE IF NOT EXISTS sync_queue (
    operation_id TEXT PRIMARY KEY,

    operation TEXT NOT NULL
        CHECK (operation IN ('UPLOAD', 'DELETE_REMOTE')),

    local_document_id TEXT NOT NULL,

    payload TEXT,

    status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (
            status IN (
                'PENDING',
                'PROCESSING',
                'FAILED',
                'COMPLETED'
            )
        ),

    attempts INTEGER NOT NULL DEFAULT 0
        CHECK (attempts >= 0),

    last_error TEXT,

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    FOREIGN KEY (local_document_id)
        REFERENCES local_documents(local_id)
        ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_sync_queue_status
ON sync_queue(status, created_at);

CREATE INDEX IF NOT EXISTS idx_sync_queue_document
ON sync_queue(local_document_id);
