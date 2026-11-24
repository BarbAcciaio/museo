<?php

declare(strict_types=1);

namespace Museo\Forms;

use InvalidArgumentException;
use RuntimeException;
use Museo\Security\SubmissionRateLimitException;

final class SubmissionService
{
    private readonly \Closure $send;
    private readonly \Closure $allow;

    public function __construct(private readonly string $from, private readonly string $to, ?callable $send = null, ?callable $allow = null)
    {
        $this->send = $send === null ? static fn (string $to, string $subject, string $body, array $headers): bool => mail($to, $subject, $body, $headers) : \Closure::fromCallable($send);
        $this->allow = $allow === null ? static fn (string $key): bool => true : \Closure::fromCallable($allow);
    }

    public function submit(string $kind, array $input, string $clientKey = 'unknown-client'): bool
    {
        if (!in_array($kind, ['contact', 'visit'], true)) throw new InvalidArgumentException('Tipo richiesta non valido.');
        // Keep the public response indistinguishable for honeypot submissions.
        if (trim((string) ($input['website'] ?? '')) !== '') return false;
        if (!(($this->allow)($clientKey))) throw new SubmissionRateLimitException('Troppe richieste. Riprova più tardi.');
        $name = trim((string) ($input['name'] ?? ''));
        $email = trim((string) ($input['email'] ?? ''));
        $phone = trim((string) ($input['phone'] ?? ''));
        if ($name === '' || mb_strlen($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) {
            throw new InvalidArgumentException('Nome o email non validi.');
        }
        if (preg_match('/[\r\n]/', $email . $this->from . $this->to) || !filter_var($this->from, FILTER_VALIDATE_EMAIL) || !filter_var($this->to, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException('Servizio email non configurato.');
        }
        if (mb_strlen($phone) > 40) throw new InvalidArgumentException('Telefono non valido.');

        if ($kind === 'contact') {
            $message = trim((string) ($input['message'] ?? ''));
            if ($message === '' || mb_strlen($message) > 5000 || ($input['consent'] ?? false) !== true) {
                throw new InvalidArgumentException('Messaggio o consenso non validi.');
            }
            $subject = 'Nuovo messaggio dal sito del Museo';
            $body = "Nome: {$name}\nEmail: {$email}\nTelefono: {$phone}\n\n{$message}";
        } else {
            $type = (string) ($input['type'] ?? '');
            $date = (string) ($input['date'] ?? '');
            $time = (string) ($input['time'] ?? '');
            $participants = filter_var($input['participants'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 150]]);
            $notes = trim((string) ($input['notes'] ?? ''));
            if (!in_array($type, ['school', 'group', 'single'], true) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !checkdate((int) substr($date, 5, 2), (int) substr($date, 8, 2), (int) substr($date, 0, 4)) || !preg_match('/^\d{2}:\d{2}$/', $time) || $participants === false || mb_strlen($notes) > 3000) {
                throw new InvalidArgumentException('Dati della richiesta visita non validi.');
            }
            $subject = 'Nuova richiesta di visita al Museo';
            $body = "Nome: {$name}\nEmail: {$email}\nTelefono: {$phone}\nTipo: {$type}\nData/ora preferite: {$date} {$time}\nPartecipanti: {$participants}\nVisita al Tempio: " . (!empty($input['minervaAddon']) ? 'sì' : 'no') . "\n\n{$notes}\n\nRichiesta di presa in carico, non conferma.";
        }
        $headers = ['From' => $this->from, 'Reply-To' => $email, 'Content-Type' => 'text/plain; charset=UTF-8'];
        if (!(($this->send)($this->to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers))) {
            throw new RuntimeException('Invio email non riuscito.');
        }
        return true;
    }
}
