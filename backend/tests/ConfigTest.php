<?php

declare(strict_types=1);

namespace Museo\Tests;

use Museo\Config;
use PHPUnit\Framework\TestCase;
use RuntimeException;

final class ConfigTest extends TestCase
{
    private function missingLocalConfigPath(): string
    {
        return dirname(__DIR__) . '/config/.missing-config-' . bin2hex(random_bytes(6)) . '.php';
    }

    public function testItLoadsDatabaseSettingsWithoutChangingTheirValues(): void
    {
        $config = Config::fromEnvironment([
            'DB_HOST' => 'db',
            'DB_PORT' => '3306',
            'DB_NAME' => 'museo_dev',
            'DB_USER' => 'museo',
            'DB_PASSWORD' => 'local-only-secret',
        ], $this->missingLocalConfigPath());

        self::assertSame([
            'host' => 'db',
            'port' => 3306,
            'name' => 'museo_dev',
            'user' => 'museo',
            'password' => 'local-only-secret',
        ], $config->database());
    }

    public function testIncompleteConfigurationFailsWithoutEchoingSecrets(): void
    {
        try {
            Config::fromEnvironment([
                'DB_HOST' => 'db',
                'DB_PASSWORD' => 'local-only-secret',
            ], $this->missingLocalConfigPath());
            self::fail('Expected incomplete configuration to be rejected.');
        } catch (RuntimeException $exception) {
            self::assertStringNotContainsString('local-only-secret', $exception->getMessage());
        }
    }

    public function testItLoadsPrivateLocalConfigurationWhenPresent(): void
    {
        $path = dirname(__DIR__) . '/config/.test-config-' . bin2hex(random_bytes(6)) . '.php';
        file_put_contents($path, "<?php return ['DB_HOST' => 'localhost', 'DB_NAME' => 'museo_test', 'DB_USER' => 'admin', 'DB_PASSWORD' => 'private'];");

        try {
            $config = Config::fromEnvironment([], $path);
            self::assertSame('museo_test', $config->database()['name']);
            self::assertSame('private', $config->database()['password']);
        } finally {
            unlink($path);
        }
    }
}
