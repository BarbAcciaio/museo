<?php

declare(strict_types=1);

namespace Museo\Tests\Auth;

use Museo\Auth\AuthService;
use Museo\Auth\Session;
use Museo\Config;
use Museo\Database\Connection;
use Museo\Security\RateLimiter;
use PDO;
use PHPUnit\Framework\TestCase;

final class AuthServiceTest extends TestCase
{
    private PDO $database;
    private string $email;
    private Session $session;

    protected function setUp(): void
    {
        $this->database = Connection::fromConfig(Config::fromEnvironment()->database());
        $this->email = 'auth-test-' . bin2hex(random_bytes(6)) . '@example.test';
        $insert = $this->database->prepare('INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, ?)');
        $insert->execute([$this->email, password_hash('test-passphrase', PASSWORD_DEFAULT), 'admin']);
        $this->session = new Session();
        $this->session->start();
    }

    protected function tearDown(): void
    {
        $this->database->prepare('DELETE FROM admin_users WHERE email = ?')->execute([$this->email]);
        $this->session->destroy();
    }

    public function testWrongPasswordIsRejectedAndRepeatedAttemptsAreRateLimited(): void
    {
        $service = new AuthService($this->database, $this->session, new RateLimiter($this->database, 2, 900));

        self::assertFalse($service->login($this->email, 'wrong-password', 'test-client')['authenticated']);
        self::assertFalse($service->login($this->email, 'wrong-password', 'test-client')['authenticated']);
        self::assertSame('rate_limited', $service->login($this->email, 'test-passphrase', 'test-client')['error']);
    }

    public function testLoginRegeneratesSessionIdAndExposesOnlySafeSessionData(): void
    {
        $service = new AuthService($this->database, $this->session, new RateLimiter($this->database));
        $originalId = session_id();

        $result = $service->login($this->email, 'test-passphrase', 'test-client');

        self::assertTrue($result['authenticated']);
        self::assertNotSame($originalId, session_id());
        $cookie = session_get_cookie_params();
        self::assertTrue($cookie['httponly']);
        self::assertSame('Lax', $cookie['samesite']);
        $sessionData = $service->session();
        self::assertSame(['authenticated' => true, 'role' => 'admin'], array_intersect_key($sessionData, ['authenticated' => true, 'role' => true]));
        self::assertIsString($sessionData['csrfToken']);
    }

    public function testLogoutInvalidatesAuthenticatedSession(): void
    {
        $service = new AuthService($this->database, $this->session, new RateLimiter($this->database));
        $service->login($this->email, 'test-passphrase', 'test-client');

        $service->logout();

        self::assertSame(['authenticated' => false, 'role' => null], $service->session());
    }
}
