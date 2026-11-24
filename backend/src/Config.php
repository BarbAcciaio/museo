<?php

declare(strict_types=1);

namespace Museo;

use RuntimeException;

final class Config
{
    private function __construct(private readonly array $database, private readonly array $mail, private readonly string $siteUrl) {}

    public static function fromEnvironment(?array $environment = null, ?string $localConfigPath = null): self
    {
        $environment ??= $_ENV + $_SERVER;
        $localConfigPath ??= dirname(__DIR__) . '/config/local.php';
        if (is_file($localConfigPath)) {
            try {
                $localConfiguration = require $localConfigPath;
            } catch (\Throwable) {
                throw new RuntimeException('Database configuration is invalid.');
            }
            if (!is_array($localConfiguration)) {
                throw new RuntimeException('Database configuration is invalid.');
            }
            $environment = array_replace($localConfiguration, $environment);
        }

        $required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
        foreach ($required as $key) {
            if (!isset($environment[$key]) || $environment[$key] === '') {
                throw new RuntimeException('Database configuration is incomplete.');
            }
        }
        $port = filter_var($environment['DB_PORT'] ?? '3306', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 65535]]);
        if ($port === false) {
            throw new RuntimeException('Database configuration is invalid.');
        }
        $mail = [
            'from' => (string) ($environment['MAIL_FROM'] ?? ''),
            'to' => (string) ($environment['MAIL_TO'] ?? ''),
        ];
        $siteUrl = rtrim((string) ($environment['SITE_URL'] ?? ''), '/');
        if ($siteUrl !== '' && (!filter_var($siteUrl, FILTER_VALIDATE_URL) || !preg_match('~^https://[a-z0-9.-]+(?::[0-9]{1,5})?$~i', $siteUrl))) throw new RuntimeException('Site URL configuration is invalid.');
        return new self(['host' => (string) $environment['DB_HOST'], 'port' => $port, 'name' => (string) $environment['DB_NAME'], 'user' => (string) $environment['DB_USER'], 'password' => (string) $environment['DB_PASSWORD']], $mail, $siteUrl);
    }

    public function database(): array { return $this->database; }
    public function mail(): array { return $this->mail; }
    public function siteUrl(): string { return $this->siteUrl; }
}
