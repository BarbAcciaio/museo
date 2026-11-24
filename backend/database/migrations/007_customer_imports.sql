CREATE TABLE IF NOT EXISTS customer_imports (
    source_key VARCHAR(190) PRIMARY KEY,
    content_id BIGINT UNSIGNED NULL,
    legacy_conflict_id BIGINT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_customer_import_content FOREIGN KEY (content_id) REFERENCES content_items(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
