<?php
declare(strict_types=1);
namespace Museo\Seo;

final class PageMetadata
{
    public function render(string $html, string $title, string $description, string $canonical, string $locale = 'it'): string
    {
        $locale = in_array($locale, ['it', 'en', 'de'], true) ? $locale : 'it';
        $escape = static fn (string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $html = (string) preg_replace_callback('/<html\b([^>]*)>/i', static function ($match) use ($locale): string {
            $attributes = preg_replace('/\s+lang\s*=\s*["\'][^"\']*["\']/i', '', $match[1]);
            return '<html' . $attributes . ' lang="' . $locale . '">';
        }, $html, 1);
        $html = (string) preg_replace('/<title\b[^>]*>.*?<\/title>/is', '', $html);
        $html = (string) preg_replace('/<meta\s+(?:name|property)="(?:description|og:title|og:description|og:url|og:locale|twitter:card|twitter:title|twitter:description)"[^>]*\/?\s*>/i', '', $html);
        $html = (string) preg_replace('/<link\s+rel="canonical"[^>]*\/?\s*>/i', '', $html);
        $t = $escape($title); $d = $escape($description); $c = $escape($canonical);
        $ogLocale = ['it' => 'it_IT', 'en' => 'en_GB', 'de' => 'de_DE'][$locale];
        $meta = "<title>{$t}</title><meta name=\"description\" content=\"{$d}\"><link rel=\"canonical\" href=\"{$c}\"><meta property=\"og:title\" content=\"{$t}\"><meta property=\"og:description\" content=\"{$d}\"><meta property=\"og:url\" content=\"{$c}\"><meta property=\"og:locale\" content=\"{$ogLocale}\"><meta name=\"twitter:card\" content=\"summary\"><meta name=\"twitter:title\" content=\"{$t}\"><meta name=\"twitter:description\" content=\"{$d}\">";
        $base=preg_replace('/\\?lang=(?:it|en|de)$/','',$canonical);
        foreach(['it','en','de'] as $language){$url=$escape($base.($language==='it'?'':'?lang='.$language));$meta.='<link rel="alternate" hreflang="'.$language.'" href="'.$url.'">';}
        return str_replace('</head>', $meta . '</head>', $html);
    }
}
