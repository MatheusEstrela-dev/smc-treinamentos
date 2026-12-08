<?php

namespace App\Modules\Auditoria\Listeners;

use App\Modules\Auditoria\Models\AuditoriaLog;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Log;

class AuditoriaAuthListener
{
    public function handle(Login|Logout|Failed $event): void
    {
        try {
            [$eventName, $user] = match (true) {
                $event instanceof Login  => ['LOGIN',        $event->user],
                $event instanceof Logout => ['LOGOUT',       $event->user],
                $event instanceof Failed => ['LOGIN_FAILED', $event->user],
            };

            $cpf = $event instanceof Failed
                ? ($event->credentials['cpf'] ?? $event->credentials['codigo_pessoa'] ?? $event->credentials['email'] ?? $user?->cod_pessoa ?? null)
                : $user?->cod_pessoa;

            $nome = $user?->name ?? $user?->nome ?? null;

            $descricao = match ($eventName) {
                'LOGIN'        => $nome
                    ? "Login bem-sucedido: {$nome} (CPF: {$cpf})"
                    : "Login bem-sucedido (CPF: {$cpf})",
                'LOGOUT'       => $nome
                    ? "Logout: {$nome} (CPF: {$cpf})"
                    : "Logout (CPF: {$cpf})",
                'LOGIN_FAILED' => "Tentativa de login falhou para CPF: " . ($cpf ?? 'desconhecido'),
                default        => $eventName,
            };

            AuditoriaLog::create([
                'user_id'    => $user?->id,
                'user_nome'  => $nome,
                'user_cpf'   => $cpf,
                'event'      => $eventName,
                'descricao'  => $descricao,
                'ip_address' => $this->ip(),
                'user_agent' => $this->ua(),
                'created_at' => now(),
            ]);

        } catch (\Throwable $e) {
            // Nunca deixar a auditoria quebrar o login/logout
            Log::error('[Auditoria] Falha ao registrar evento de autenticação', [
                'event'     => $event::class,
                'error'     => $e->getMessage(),
                'file'      => $e->getFile() . ':' . $e->getLine(),
            ]);
        }
    }

    /**
     * IP real do cliente via X-Forwarded-For (Azure/proxies reversos).
     */
    private function ip(): ?string
    {
        try {
            $req = request();
            $forwarded = $req->header('X-Forwarded-For');
            if ($forwarded) {
                $first = trim(explode(',', $forwarded)[0]);
                if (filter_var($first, FILTER_VALIDATE_IP)) {
                    return $first;
                }
            }
            return $req->header('X-Real-IP') ?? $req->ip();
        } catch (\Throwable) {
            return null;
        }
    }

    private function ua(): ?string
    {
        try { return substr(request()->userAgent() ?? '', 0, 500); } catch (\Throwable) { return null; }
    }
}
