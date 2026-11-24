CREATE TABLE IF NOT EXISTS auth_login_attempts (
    subject_hash CHAR(64) PRIMARY KEY,
    window_started_at DATETIME NOT NULL,
    attempts INT UNSIGNED NOT NULL DEFAULT 0,
    KEY idx_auth_attempt_window (window_started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
