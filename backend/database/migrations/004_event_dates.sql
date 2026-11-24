ALTER TABLE content_items
    ADD COLUMN event_start_at DATETIME NULL AFTER publish_at,
    ADD COLUMN event_end_at DATETIME NULL AFTER event_start_at,
    ADD KEY idx_event_schedule (type, status, event_start_at);
