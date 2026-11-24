<?php

declare(strict_types=1);

namespace Museo\Security;

final class AdminAccess
{
    public static function assert(array $session): void
    {
        if (($session['authenticated'] ?? false) !== true) {
            throw new AuthorizationException(401, 'unauthenticated');
        }
        if (($session['role'] ?? null) !== 'admin') {
            throw new AuthorizationException(403, 'forbidden');
        }
    }
}
