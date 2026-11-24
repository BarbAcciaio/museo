<?php

declare(strict_types=1);

namespace Museo\Tests\Security;

use Museo\Security\AdminAccess;
use Museo\Security\AuthorizationException;
use PHPUnit\Framework\TestCase;

final class AdminAccessTest extends TestCase
{
    public function testUnauthenticatedAndNonAdminSessionsAreRejected(): void
    {
        try {
            AdminAccess::assert(['authenticated' => false, 'role' => null]);
            self::fail('Expected an unauthenticated session to be rejected.');
        } catch (AuthorizationException $exception) {
            self::assertSame(401, $exception->status());
        }

        try {
            AdminAccess::assert(['authenticated' => true, 'role' => 'editor']);
            self::fail('Expected a non-admin role to be rejected.');
        } catch (AuthorizationException $exception) {
            self::assertSame(403, $exception->status());
        }
    }

    public function testAdminSessionIsAllowed(): void
    {
        AdminAccess::assert(['authenticated' => true, 'role' => 'admin']);
        self::assertTrue(true);
    }
}
