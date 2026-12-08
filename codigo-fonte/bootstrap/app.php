<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Azure App Service faz SSL termination e repassa HTTP ao container.
        // Sem isso, asset() gera URLs http:// mesmo quando o usuário acessa via https://,
        // quebrando o CSP 'self' (http ≠ https origin).
        $middleware->trustProxies(at: '*');

        // Inertia.js — compartilha dados globais (auth, flash) com o React
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);

        // Rotas com JWT próprio — dispensam verificação de CSRF
        $middleware->validateCsrfTokens(except: [
            'usuarios/csv-import',
            'lancamentos/csv-import',
        ]);

        // Named middleware aliases
        $middleware->alias([
            'auth.jwt'   => \App\Presentation\Http\Middleware\JWTFromCookie::class,
            'guest.jwt'  => \App\Presentation\Http\Middleware\RedirectIfAuthenticated::class,
            'role'       => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
