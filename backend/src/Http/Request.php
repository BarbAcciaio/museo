<?php

declare(strict_types=1);

namespace Museo\Http;

use JsonException;

final class Request
{
    private function __construct(
        private readonly string $method,
        private readonly string $path,
        private readonly array $query,
        private readonly array $headers,
        private readonly ?array $json,
        private readonly array $jsonLists,
    ) {
    }

    public static function fromGlobals(?array $server = null, ?string $rawBody = null): self
    {
        $server ??= $_SERVER;
        $uri = (string) ($server['REQUEST_URI'] ?? '/');
        $path = parse_url($uri, PHP_URL_PATH);
        $query = [];
        parse_str((string) ($server['QUERY_STRING'] ?? parse_url($uri, PHP_URL_QUERY) ?? ''), $query);

        $headers = [];
        foreach ($server as $key => $value) {
            if (str_starts_with($key, 'HTTP_')) {
                $name = str_replace('_', '-', strtolower(substr($key, 5)));
                $headers[$name] = (string) $value;
            }
        }
        if (isset($server['CONTENT_TYPE'])) {
            $headers['content-type'] = (string) $server['CONTENT_TYPE'];
        }

        $rawBody ??= (string) file_get_contents('php://input');
        $json = null;
        $jsonLists = [];
        if (str_contains(strtolower($headers['content-type'] ?? ''), 'application/json') && $rawBody !== '') {
            $decoded = json_decode($rawBody, true, 512, JSON_THROW_ON_ERROR);
            if (!is_array($decoded)) {
                throw new JsonException('JSON request body must be an object or array.');
            }
            $json = $decoded;
            $typed = json_decode($rawBody, false, 512, JSON_THROW_ON_ERROR);
            if (is_object($typed)) foreach (get_object_vars($typed) as $key => $value) if (is_array($value)) $jsonLists[] = $key;
        }

        return new self(strtoupper((string) ($server['REQUEST_METHOD'] ?? 'GET')), is_string($path) ? $path : '/', $query, $headers, $json, $jsonLists);
    }

    public function method(): string { return $this->method; }
    public function path(): string { return $this->path; }
    public function query(): array { return $this->query; }
    public function header(string $name): ?string { return $this->headers[strtolower(str_replace('_', '-', $name))] ?? null; }
    public function jsonFieldIsList(string $key): bool { return in_array($key, $this->jsonLists, true); }
    public function json(): ?array { return $this->json; }
}
