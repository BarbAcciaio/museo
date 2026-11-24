<?php
declare(strict_types=1);
namespace Museo\Seo;

final class RoutePath
{
    public static function withoutTrailingSlash(string $path): ?string
    {
        return preg_match('#^/[a-z0-9-]+(?:/[a-z0-9-]+)*/$#', $path) === 1 ? rtrim($path, '/') : null;
    }
}
