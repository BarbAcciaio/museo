<?php
declare(strict_types=1);

use Museo\Config;
use Museo\Content\ContentImporter;
use Museo\Database\Connection;

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$composer = dirname(__DIR__) . '/vendor/autoload.php';
require is_file($composer) ? $composer : dirname(__DIR__) . '/autoload.php';
$path = $argv[1] ?? '';
if ($path === '' || !is_file($path) || filesize($path) > 5 * 1024 * 1024) { fwrite(STDERR, "Specificare un file JSON valido entro 5 MB.\n"); exit(1); }
try { $items = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR); }
catch (Throwable) { fwrite(STDERR, "JSON non valido.\n"); exit(1); }
if (!is_array($items) || !array_is_list($items)) { fwrite(STDERR, "Il file deve contenere un elenco di contenuti.\n"); exit(1); }
fwrite(STDOUT, "Importare " . count($items) . " contenuti come bozze? Scrivi SI: ");
if (trim((string) fgets(STDIN)) !== 'SI') { fwrite(STDOUT, "Operazione annullata.\n"); exit(1); }
try {
    $result = (new ContentImporter(Connection::fromConfig(Config::fromEnvironment()->database())))->import($items);
    fwrite(STDOUT, "Bozze create: {$result['created']}. Elementi non importati: " . implode(', ', $result['errors']) . "\n");
    exit($result['errors'] === [] ? 0 : 1);
} catch (Throwable) { fwrite(STDERR, "Importazione interrotta; alcune bozze potrebbero essere già state create.\n"); exit(1); }
