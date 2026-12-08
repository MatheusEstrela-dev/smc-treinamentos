<?php

declare(strict_types=1);

namespace App\Application\Auth\Handlers;

use App\Application\Auth\Commands\LogoutCommand;
use App\Domain\Auth\Contracts\TokenBlacklistInterface;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Log;
use Tymon\JWTAuth\Facades\JWTAuth;

final class LogoutHandler
{
    public function __construct(
        private readonly TokenBlacklistInterface $blacklist,
    ) {}

    public function handle(LogoutCommand $command): void
    {
        // Captura o usuário antes de invalidar (para o evento de auditoria)
        $user = null;
        try {
            $user = JWTAuth::setToken($command->token)->toUser();
        } catch (\Throwable) {
            // Token inválido ou expirado — segue para invalidação mesmo assim
        }

        // Invalidate via tymon's own blacklist
        JWTAuth::setToken($command->token)->invalidate();

        // Redundant blacklist in DragonflyDB — TTL matches JWT expiry (60 min)
        $this->blacklist->revoke($command->token, ttlSecs: 3600);

        // Dispara evento de logout — dentro de try/catch para nunca impedir o logout
        if ($user) {
            try {
                event(new Logout('jwt', $user));
            } catch (\Throwable $e) {
                Log::warning('[Auditoria] Falha ao registrar LOGOUT: ' . $e->getMessage());
            }
        }
    }
}
