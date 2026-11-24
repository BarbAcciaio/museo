<?php

declare(strict_types=1);

namespace Museo\Validation;

use RuntimeException;

final class ContentValidationException extends RuntimeException
{
    public function __construct(private readonly array $validationErrors)
    {
        parent::__construct('Content validation failed.');
    }

    public function errors(): array { return $this->validationErrors; }
}
