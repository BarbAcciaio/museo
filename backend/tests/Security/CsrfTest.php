<?php

declare(strict_types=1);

namespace Museo\Tests\Security;

use Museo\Auth\Session;
use Museo\Http\Request;
use Museo\Security\Csrf;
use PHPUnit\Framework\TestCase;
use RuntimeException;

final class CsrfTest extends TestCase
{
    private Session $session;

    protected function setUp(): void
    {
        $this->session = new Session();
        $this->session->start();
    }

    protected function tearDown(): void
    {
        $this->session->destroy();
    }

    public function testMutatingRequestRequiresTheIssuedToken(): void
    {
        $token = Csrf::issue($this->session);
        $request = Request::fromGlobals([
            'REQUEST_METHOD' => 'POST',
            'REQUEST_URI' => '/api/v1/admin/events',
            'HTTP_X_CSRF_TOKEN' => $token,
        ], '{}');

        Csrf::assert($request, $this->session);

        $missing = Request::fromGlobals(['REQUEST_METHOD' => 'POST', 'REQUEST_URI' => '/api/v1/admin/events'], '{}');
        $this->expectException(RuntimeException::class);
        Csrf::assert($missing, $this->session);
    }
}
