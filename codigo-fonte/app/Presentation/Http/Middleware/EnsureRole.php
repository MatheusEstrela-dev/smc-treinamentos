<?php

namespace App\Presentation\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Verifica se o usuário autenticado possui o papel (role) exigido.
 * Deve ser usado APÓS auth.jwt na pilha de middlewares.
 *
 * Uso na rota: ->middleware(['auth.jwt', 'role:admin'])
 * Múltiplos papéis (OR): ->middleware(['auth.jwt', 'role:admin,gestor'])
 */
final class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        // Basta ter um dos papéis exigidos
        if ($user === null || ! $user->hasAnyRole($roles)) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Acesso negado.'], 403);
            }

            return response('Acesso negado.', 403);
        }

        return $next($request);
    }
}
