<?php

declare(strict_types=1);

namespace Museo\Auth;

use Museo\Security\Csrf;
use Museo\Security\RateLimiter;
use PDO;

final class AuthService
{
    public function __construct(private readonly PDO $database, private readonly Session $session, private readonly RateLimiter $rateLimiter) {}

    public function login(string $email, string $password, string $clientKey): array
    {
        $email = strtolower(trim($email));
        $rateKey = $email . '|' . $clientKey;
        if (!$this->rateLimiter->consume($rateKey)) {
            return ['authenticated' => false, 'error' => 'rate_limited'];
        }

        $statement = $this->database->prepare('SELECT id, password_hash, role FROM admin_users WHERE email = ? LIMIT 1');
        $statement->execute([$email]);
        $user = $statement->fetch();
        if (!is_array($user) || !password_verify($password, (string) $user['password_hash'])) {
            return ['authenticated' => false, 'error' => 'invalid_credentials'];
        }

        $this->rateLimiter->reset($rateKey);
        $this->session->regenerateId();
        $this->session->set('admin_user_id', (int) $user['id']);
        $this->session->set('admin_role', (string) $user['role']);
        $this->session->set('csrf_token', bin2hex(random_bytes(32)));
        return ['authenticated' => true, 'role' => (string) $user['role']];
    }

    public function session(): array
    {
        $this->session->start();
        $userId = $this->session->get('admin_user_id');
        if (!is_int($userId)) {
            return ['authenticated' => false, 'role' => null];
        }
        $statement = $this->database->prepare('SELECT role FROM admin_users WHERE id = ? LIMIT 1');
        $statement->execute([$userId]);
        $role = $statement->fetchColumn();
        if (!is_string($role)) {
            $this->logout();
            return ['authenticated' => false, 'role' => null];
        }
        $this->session->set('admin_role', $role);
        return ['authenticated' => true, 'role' => $role, 'csrfToken' => Csrf::issue($this->session)];
    }

    public function logout(): void
    {
        $this->session->destroy();
    }
}
