<?php
declare(strict_types=1);
namespace Museo\Media;

final class ImageValidator
{
    public function validate(string $path, string $name, string $alt): array
    {
        $size = @filesize($path);
        if ($size === false || $size < 1 || $size > 8 * 1024 * 1024 || trim($alt) === '' || strlen($alt) > 255 || basename($name) !== $name || str_contains($name, '\\')) throw new \InvalidArgumentException('File o testo alternativo non valido.');
        $image = @getimagesize($path);
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($path);
        $allowed = ['image/jpeg' => ['jpg', 'jpeg'], 'image/png' => ['png'], 'image/webp' => ['webp']];
        $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if (!$image || !isset($allowed[$mime]) || $image['mime'] !== $mime || !in_array($extension, $allowed[$mime], true) || $image[0] < 1 || $image[1] < 1 || $image[0] > 10000 || $image[1] > 10000 || $image[0] * $image[1] > 16000000) throw new \InvalidArgumentException('Immagine non valida.');
        if (!function_exists('imagecreatefromstring')) throw new \RuntimeException('Estensione GD non disponibile.');
        $decoded = @imagecreatefromstring((string) file_get_contents($path));
        if ($decoded === false) throw new \InvalidArgumentException('Immagine danneggiata.');
        return ['mime' => $mime, 'width' => $image[0], 'height' => $image[1], 'size' => $size];
    }
}
