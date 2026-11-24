<?php

declare(strict_types=1);

namespace Museo\Tests\Http;

use Museo\Http\Response;
use PHPUnit\Framework\TestCase;

final class ResponseTest extends TestCase
{
    public function testItCreatesAJsonResponseWithStatusAndContentType(): void
    {
        $response = Response::json(201, ['data' => ['id' => 7], 'error' => null]);

        self::assertSame(201, $response->status());
        self::assertSame(['Content-Type' => 'application/json; charset=utf-8'], $response->headers());
        self::assertSame(
            ['data' => ['id' => 7], 'error' => null],
            json_decode($response->body(), true, flags: JSON_THROW_ON_ERROR),
        );
    }
}
