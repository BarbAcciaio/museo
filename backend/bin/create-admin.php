<?php
declare(strict_types=1);

use Museo\Auth\AdminProvisioner;
use Museo\Config;
use Museo\Database\Connection;

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$composer = dirname(__DIR__) . '/vendor/autoload.php';
require is_file($composer) ? $composer : dirname(__DIR__) . '/autoload.php';
if (!function_exists('stream_isatty') || !stream_isatty(STDIN) || PHP_OS_FAMILY === 'Windows') {
    fwrite(STDERR, "Eseguire da terminale interattivo Unix con input nascosto.\n"); exit(1);
}
fwrite(STDOUT, "Email amministratore: "); $email = trim((string) fgets(STDIN));
fwrite(STDOUT, "Password (almeno 12 caratteri): ");
system('stty -echo', $status);
if ($status !== 0) { fwrite(STDERR, "Impossibile nascondere la password.\n"); exit(1); }
try { $password = rtrim((string) fgets(STDIN), "\r\n"); } finally { system('stty echo'); fwrite(STDOUT, "\n"); }
fwrite(STDOUT, "Creare il primo amministratore? Scrivi SI: ");
if (trim((string) fgets(STDIN)) !== 'SI') { fwrite(STDOUT, "Operazione annullata.\n"); exit(1); }
try { (new AdminProvisioner(Connection::fromConfig(Config::fromEnvironment()->database())))->createFirst($email, $password); fwrite(STDOUT, "Amministratore creato.\n"); }
catch (Throwable) { fwrite(STDERR, "Creazione non riuscita. Verifica dati, configurazione e assenza di altri amministratori.\n"); exit(1); }
