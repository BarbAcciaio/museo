<?php
declare(strict_types=1);
namespace Museo\Seo;

final class Sitemap
{
    public function render(string $base, array $eventSlugs = []): string
    {
        $paths = ['', '/museo', '/casa-museo', '/galleria', '/contatti', '/eventi'];
        foreach ($eventSlugs as $slug) $paths[] = '/eventi/' . $slug;
        $xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach (array_unique($paths) as $path) {
            $url = rtrim($base, '/') . ($path ?: '/');
            foreach (['', '?lang=en', '?lang=de'] as $language) $xml .= '<url><loc>' . htmlspecialchars($url . $language, ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</loc></url>';
        }
        return $xml . '</urlset>';
    }
}
