<?php

namespace App\Presentation\Http\Middleware;

use App\Domain\Auth\Contracts\TokenBlacklistInterface;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tymon\JWTAuth\Exceptions\JWTException;
use Tymon\JWTAuth\Facades\JWTAuth;

/**
 * Redireciona usuários já autenticados para fora das rotas de guest (ex: /login).
 * Oposto do JWTFromCookie: se o token for válido, redireciona para home.
 */
final class RedirectIfAuthenticated
{
    public function __construct(
        private readonly TokenBlacklistInterface $blacklist,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->cookie('auth_token');

        if ($token && ! $this->blacklist->isRevoked($token)) {
            $request->headers->set('Authorization', 'Bearer ' . $token);

            try {
                JWTAuth::parseToken()->authenticate();

                // Token válido e não revogado → usuário já autenticado, redireciona
                return redirect()->route('home');
            } catch (JWTException) {
                // Token inválido ou expirado → trata como guest, deixa passar
            }
        }

        return $next($request);
    }
}
