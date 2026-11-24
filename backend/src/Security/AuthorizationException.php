<?php

declare(strict_types=1);

namespace Museo\Security;

use RuntimeException;

final class AuthorizationException extends RuntimeException
{
    public function __construct(private readonly int $status, private readonly string $errorCode)
    {
        parent::__construct($errorCode);
    }

    public function status(): int { return $this->status; }
    public function errorCode(): string { return $this->errorCode; }
}
