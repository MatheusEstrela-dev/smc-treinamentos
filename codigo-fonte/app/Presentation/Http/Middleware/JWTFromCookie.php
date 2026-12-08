<?php

namespace App\Presentation\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tymon\JWTAuth\Exceptions\JWTException;
use Tymon\JWTAuth\Facades\JWTAuth;

final class JWTFromCookie
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->cookie('auth_token');

        if (! $token) {
            // Permite actingAs($user, 'web') nos testes sem exigir cookie JWT.
            // Em requisicoes reais, o usuario sempre vem do cookie atual.
            if (app()->runningUnitTests() && auth('web')->check()) {
                return $next($request);
            }

            return $this->unauthenticated($request);
        }

        // Injeta o token para o guard JWT resolver o usuario.
        $request->headers->set('Authorization', 'Bearer ' . $token);

        try {
            $user = JWTAuth::parseToken()->authenticate();
        } catch (JWTException) {
            return $this->unauthenticated($request);
        }

        // authenticate() retorna false quando o usuario nao existe mais no banco.
        if (! $user) {
            return $this->unauthenticated($request);
        }

        // Expoe o usuario via $request->user() no guard 'web' (padrao),
        // necessario para Spatie Permission e HandleInertiaRequests.
        auth('web')->setUser($user);

        return $next($request);
    }

    private function unauthenticated(Request $request): Response
    {
        // Limpa cookie expirado ou invalido.
        $clearCookie = cookie()->forget('auth_token');

        if ($request->expectsJson()) {
            return response()->json(['message' => 'Nao autenticado.'], 401)
                ->withCookie($clearCookie);
        }

        return redirect()->route('login')->withCookie($clearCookie);
    }
}
