<?php

declare(strict_types=1);

namespace Museo\Repository;

use RuntimeException;

final class ContentConflictException extends RuntimeException
{
    public function __construct(private readonly string $field)
    {
        parent::__construct('Content conflict.');
    }

    public function field(): string { return $this->field; }
}
