<?php
declare(strict_types=1);
namespace Museo\Tests\Auth;

use Museo\Auth\AdminProvisioner;
use PDO;
use PHPUnit\Framework\TestCase;

final class AdminProvisionerTest extends TestCase
{
    public function testRejectsPasswordsLongerThanBcryptLimit(): void
    {
        $db = new PDO('sqlite::memory:');
        $db->exec('CREATE TABLE admin_users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, password_hash TEXT, role TEXT)');
        $this->expectException(\InvalidArgumentException::class);
        (new AdminProvisioner($db))->createFirst('admin@example.test', str_repeat('a', 73));
    }
    public function testCreatesOnlyTheFirstAdministratorWithHashedPassword(): void
    {
        $db = new PDO('sqlite::memory:');
        $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $db->exec('CREATE TABLE admin_users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, password_hash TEXT, role TEXT)');
        $service = new AdminProvisioner($db);
        $service->createFirst('admin@example.test', 'long-enough-password');
        $user = $db->query('SELECT * FROM admin_users')->fetch(PDO::FETCH_ASSOC);
        self::assertTrue(password_verify('long-enough-password', $user['password_hash']));
        self::assertSame('admin', $user['role']);
        $this->expectException(\RuntimeException::class);
        $service->createFirst('other@example.test', 'long-enough-password');
    }
}
