<?php

declare(strict_types=1);

namespace Museo\Tests\Http;

use JsonException;
use Museo\Http\Request;
use PHPUnit\Framework\TestCase;

final class RequestTest extends TestCase
{
    public function testItNormalizesAnIncomingJsonRequest(): void
    {
        $request = Request::fromGlobals(
            [
                'REQUEST_METHOD' => 'post',
                'REQUEST_URI' => '/api/v1/contact?topic=visit',
                'QUERY_STRING' => 'topic=visit',
                'CONTENT_TYPE' => 'application/json',
                'HTTP_ACCEPT' => 'application/json',
            ],
            '{"name":"Ada"}',
        );

        self::assertSame('POST', $request->method());
        self::assertSame('/api/v1/contact', $request->path());
        self::assertSame(['topic' => 'visit'], $request->query());
        self::assertSame('application/json', $request->header('content-type'));
        self::assertSame('application/json', $request->header('Accept'));
        self::assertSame(['name' => 'Ada'], $request->json());
    }

    public function testJsonListsAreDistinctFromEmptyAndNumericObjects(): void
    {
        foreach(['[]'=>true,'{}'=>false,'{"0":1}'=>false,'[1]'=>true] as $json=>$expected){
            $r=Request::fromGlobals(['CONTENT_TYPE'=>'application/json'],'{"mediaIds":'.$json.'}');
            self::assertSame($expected,$r->jsonFieldIsList('mediaIds'));
        }
    }
    public function testItRejectsMalformedJson(): void
    {
        $this->expectException(JsonException::class);

        Request::fromGlobals(
            [
                'REQUEST_METHOD' => 'POST',
                'REQUEST_URI' => '/api/v1/contact',
                'CONTENT_TYPE' => 'application/json',
            ],
            '{"name":',
        );
    }
}
