<?php
declare(strict_types=1);
namespace Museo\Auth;

use PDO;

final class AdminProvisioner
{
    public function __construct(private readonly PDO $db) {}
    public function createFirst(string $email, string $password): void
    {
        $email = trim($email);
        if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12 || strlen($password) > 72) throw new \InvalidArgumentException('Email o password non valida.');
        $mysql = $this->db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql';
        if ($mysql && (int) $this->db->query("SELECT GET_LOCK('museo_create_first_admin', 5)")->fetchColumn() !== 1) throw new \RuntimeException('Installazione occupata.');
        try {
            $this->db->beginTransaction();
            if ((int) $this->db->query('SELECT COUNT(*) FROM admin_users')->fetchColumn() !== 0) throw new \RuntimeException('Esiste già un amministratore.');
            $q = $this->db->prepare('INSERT INTO admin_users (email,password_hash,role) VALUES (?,?,?)');
            $q->execute([$email, password_hash($password, PASSWORD_DEFAULT), 'admin']);
            $this->db->commit();
        } catch (\Throwable $e) { if ($this->db->inTransaction()) $this->db->rollBack(); throw $e; }
        finally { if ($mysql) $this->db->query("SELECT RELEASE_LOCK('museo_create_first_admin')"); }
    }
}
