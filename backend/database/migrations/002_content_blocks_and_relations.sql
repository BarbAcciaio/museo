CREATE TABLE IF NOT EXISTS content_blocks (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    content_id BIGINT UNSIGNED NOT NULL,
    locale CHAR(2) NOT NULL,
    block_type VARCHAR(64) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    payload JSON NOT NULL,
    CONSTRAINT fk_block_content FOREIGN KEY (content_id) REFERENCES content_items(id) ON DELETE CASCADE,
    CONSTRAINT chk_block_locale CHECK (locale IN ('it','en','de')),
    KEY idx_blocks_order (content_id, locale, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS content_media (
    content_id BIGINT UNSIGNED NOT NULL,
    media_id BIGINT UNSIGNED NOT NULL,
    usage_type VARCHAR(32) NOT NULL DEFAULT 'inline',
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (content_id, media_id, usage_type),
    CONSTRAINT fk_content_media_content FOREIGN KEY (content_id) REFERENCES content_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_content_media_media FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE RESTRICT,
    KEY idx_content_media_order (content_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE content_items
    ADD CONSTRAINT fk_content_cover_media FOREIGN KEY (cover_media_id) REFERENCES media(id) ON DELETE SET NULL;
