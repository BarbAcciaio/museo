<?php

declare(strict_types=1);

namespace Museo\Security;

use InvalidArgumentException;
use PDO;

final class RateLimiter
{
    public function __construct(private readonly PDO $database, private readonly int $maximum = 5, private readonly int $windowSeconds = 900)
    {
        if ($maximum < 1 || $windowSeconds < 1) {
            throw new InvalidArgumentException('Rate limit settings must be positive.');
        }
    }

    public function consume(string $key): bool
    {
        $hash = hash('sha256', $key);
        $window = $this->windowSeconds;
        $statement = $this->database->prepare(
            'INSERT INTO auth_login_attempts (subject_hash, window_started_at, attempts) VALUES (?, UTC_TIMESTAMP(), 1) '
            . "ON DUPLICATE KEY UPDATE attempts = IF(window_started_at < UTC_TIMESTAMP() - INTERVAL {$window} SECOND, 1, attempts + 1), "
            . "window_started_at = IF(window_started_at < UTC_TIMESTAMP() - INTERVAL {$window} SECOND, UTC_TIMESTAMP(), window_started_at)"
        );
        $statement->execute([$hash]);
        $read = $this->database->prepare('SELECT attempts FROM auth_login_attempts WHERE subject_hash = ?');
        $read->execute([$hash]);
        return (int) $read->fetchColumn() <= $this->maximum;
    }

    public function reset(string $key): void
    {
        $statement = $this->database->prepare('DELETE FROM auth_login_attempts WHERE subject_hash = ?');
        $statement->execute([hash('sha256', $key)]);
    }
}
