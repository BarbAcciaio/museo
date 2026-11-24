<?php
declare(strict_types=1);

use Museo\Config;
use Museo\Database\Connection;

if (PHP_SAPI !== 'cli' || getenv('APP_ENV') !== 'local') {
    fwrite(STDERR, "Provisioning disponibile soltanto nel runtime locale.\n");
    exit(1);
}
require dirname(__DIR__) . '/autoload.php';

$email = trim((string) getenv('LOCAL_ADMIN_EMAIL'));
$password = (string) getenv('LOCAL_ADMIN_PASSWORD');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12 || strlen($password) > 72) {
    fwrite(STDERR, "Credenziali amministratore locale non valide.\n");
    exit(1);
}

$db = Connection::fromConfig(Config::fromEnvironment()->database());
$statement = $db->prepare(
    'INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, ?) '
    . 'ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role)'
);
$statement->execute([$email, password_hash($password, PASSWORD_DEFAULT), 'admin']);
fwrite(STDOUT, "Amministratore locale disponibile: {$email}\n");
