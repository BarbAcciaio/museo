<?php

declare(strict_types=1);

use Museo\Config;
use Museo\Database\Connection;

$composer = dirname(__DIR__) . '/vendor/autoload.php';
require is_file($composer) ? $composer : dirname(__DIR__) . '/autoload.php';

try {
    $pdo = Connection::fromConfig(Config::fromEnvironment()->database());
    $pdo->exec("CREATE TABLE IF NOT EXISTS schema_migrations (version VARCHAR(100) PRIMARY KEY, applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $check = $pdo->prepare('SELECT 1 FROM schema_migrations WHERE version = ?');
    $record = $pdo->prepare('INSERT INTO schema_migrations (version) VALUES (?)');
    foreach (glob(dirname(__DIR__) . '/database/migrations/*.sql') as $file) {
        $version = pathinfo($file, PATHINFO_FILENAME);
        $check->execute([$version]);
        if ($check->fetchColumn()) {
            fwrite(STDOUT, "Migration {$version} already applied.\n");
            continue;
        }
        $sql = file_get_contents($file);
        foreach (array_filter(array_map('trim', explode(';', (string) $sql))) as $statement) {
            $pdo->exec($statement);
        }
        $record->execute([$version]);
        fwrite(STDOUT, "Migration {$version} applied.\n");
    }
} catch (Throwable $exception) {
    fwrite(STDERR, "Migration failed; check private server logs and database settings.\n");
    exit(1);
}
