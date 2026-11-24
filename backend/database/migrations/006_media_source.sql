ALTER TABLE media ADD COLUMN source_url VARCHAR(512) NULL, ADD UNIQUE KEY uq_media_source_url (source_url);
