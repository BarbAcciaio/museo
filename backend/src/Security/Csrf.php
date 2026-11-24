<?php

declare(strict_types=1);

namespace Museo\Security;

use Museo\Auth\Session;
use Museo\Http\Request;
use RuntimeException;

final class Csrf
{
    public static function issue(Session $session): string
    {
        $token = $session->get('csrf_token');
        if (!is_string($token) || strlen($token) < 32) {
            $token = bin2hex(random_bytes(32));
            $session->set('csrf_token', $token);
        }
        return $token;
    }

    public static function assert(Request $request, Session $session): void
    {
        $expected = $session->get('csrf_token');
        $received = $request->header('x-csrf-token');
        if (!is_string($expected) || !is_string($received) || !hash_equals($expected, $received)) {
            throw new RuntimeException('CSRF validation failed.');
        }
    }
}
