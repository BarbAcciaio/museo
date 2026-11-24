<?php
declare(strict_types=1);
namespace Museo\Tests\Media;

use Museo\Media\ImageValidator;
use PHPUnit\Framework\TestCase;

final class ImageValidationTest extends TestCase
{
    public function testRejectsCorruptAndMismatchedImages(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'museum');
        try {
            imagepng(imagecreatetruecolor(2, 2), $path);
            $validator = new ImageValidator();
            self::assertSame('image/png', $validator->validate($path, 'photo.png', 'Descrizione')['mime']);
            foreach ([['photo.jpg', 'Descrizione'], ['../photo.png', 'Descrizione'], ['photo.png', '']] as [$name, $alt]) {
                try { $validator->validate($path, $name, $alt); self::fail('Invalid image accepted'); }
                catch (\InvalidArgumentException) { self::assertTrue(true); }
            }
            file_put_contents($path, 'not an image');
            $this->expectException(\InvalidArgumentException::class);
            $validator->validate($path, 'photo.png', 'Descrizione');
        } finally { unlink($path); }
    }

    public function testRejectsTruncatedImageWithValidHeader(): void
    {
        $path = tempnam(sys_get_temp_dir(), 'museum');
        try {
            file_put_contents($path, substr(base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aXcAAAAASUVORK5CYII='), 0, 33));
            $this->expectException(\InvalidArgumentException::class);
            (new ImageValidator())->validate($path, 'photo.png', 'Descrizione');
        } finally { unlink($path); }
    }
}
