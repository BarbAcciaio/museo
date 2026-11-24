<?php

declare(strict_types=1);

namespace Museo\Http;

final class Response
{
    private function __construct(private readonly int $status, private readonly array $headers, private readonly string $body) {}

    public static function json(int $status, array $body): self
    {
        return new self($status, ['Content-Type' => 'application/json; charset=utf-8'], json_encode($body, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    public function status(): int { return $this->status; }
    public function headers(): array { return $this->headers; }
    public function body(): string { return $this->body; }

    public function send(): never
    {
        http_response_code($this->status);
        foreach ($this->headers as $name => $value) {
            header($name . ': ' . $value);
        }
        echo $this->body;
        exit;
    }
}
