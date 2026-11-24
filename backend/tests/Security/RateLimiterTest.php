<?php

declare(strict_types=1);

namespace Museo\Tests\Security;

use Museo\Config;
use Museo\Database\Connection;
use Museo\Security\RateLimiter;
use PHPUnit\Framework\TestCase;
use PDO;

final class RateLimiterTest extends TestCase
{
    public function testLimitsAttemptsForAKeyWithinTheConfiguredWindow(): void
    {
        $database = Connection::fromConfig(Config::fromEnvironment()->database());
        $limiter = new RateLimiter($database, 2, 900);
        $key = 'rate-test-' . bin2hex(random_bytes(6));

        try {
            self::assertTrue($limiter->consume($key));
            self::assertTrue($limiter->consume($key));
            self::assertFalse($limiter->consume($key));
        } finally {
            $statement = $database->prepare('DELETE FROM auth_login_attempts WHERE subject_hash = ?');
            $statement->execute([hash('sha256', $key)]);
        }
    }
}
