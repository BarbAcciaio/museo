<?php

declare(strict_types=1);

namespace Museo\Tests\Forms;

use InvalidArgumentException;
use Museo\Forms\SubmissionService;
use Museo\Security\SubmissionRateLimitException;
use PHPUnit\Framework\TestCase;
use RuntimeException;

final class SubmissionServiceTest extends TestCase
{
    public function testContactSubmissionUsesMuseumRecipientAndSafeReplyAddress(): void
    {
        $sent = null;
        $service = new SubmissionService('noreply@example.org', 'museum@example.org', static function (...$message) use (&$sent): bool { $sent = $message; return true; });

        self::assertTrue($service->submit('contact', ['name' => 'Ada', 'email' => 'ada@example.net', 'phone' => '', 'message' => 'Buongiorno', 'consent' => true]));

        self::assertSame('museum@example.org', $sent[0]);
        self::assertStringContainsString('=?UTF-8?B?', $sent[1]);
        self::assertStringContainsString('Buongiorno', $sent[2]);
        self::assertSame('ada@example.net', $sent[3]['Reply-To']);
    }

    public function testContactSubmissionRejectsInvalidEmailAndMissingConsent(): void
    {
        $service = new SubmissionService('noreply@example.org', 'museum@example.org', static fn (): bool => true);
        $this->expectException(InvalidArgumentException::class);
        $service->submit('contact', ['name' => 'Ada', 'email' => "bad\r\nBcc:other@example.org", 'message' => 'Test', 'consent' => false]);
    }

    public function testFilledHoneypotDoesNotSendEmail(): void
    {
        $called = false;
        $service = new SubmissionService('noreply@example.org', 'museum@example.org', static function () use (&$called): bool { $called = true; return true; });
        self::assertFalse($service->submit('contact', ['website' => 'spam']));
        self::assertFalse($called);
    }

    public function testSubmissionIsRejectedWhenRateLimitDeniesIt(): void
    {
        $sent = false;
        $service = new SubmissionService('noreply@example.org', 'museum@example.org', static function () use (&$sent): bool { $sent = true; return true; }, static fn (string $clientKey): bool => false);
        try {
            $service->submit('contact', ['name' => 'Ada', 'email' => 'ada@example.net', 'message' => 'Test', 'consent' => true], '127.0.0.1');
            self::fail('Rate limited submissions must be rejected.');
        } catch (SubmissionRateLimitException) {
            self::assertFalse($sent);
        }
    }

    public function testFailedMailTransportIsReportedAsFailure(): void
    {
        $service = new SubmissionService('noreply@example.org', 'museum@example.org', static fn (): bool => false);
        $this->expectException(RuntimeException::class);
        $service->submit('contact', ['name' => 'Ada', 'email' => 'ada@example.net', 'message' => 'Test', 'consent' => true]);
    }
}
