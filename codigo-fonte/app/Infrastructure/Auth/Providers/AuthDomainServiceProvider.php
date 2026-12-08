<?php

namespace App\Infrastructure\Auth\Providers;

use App\Application\Auth\Handlers\LoginHandler;
use App\Application\Auth\Handlers\LogoutHandler;
use App\Domain\Auth\Contracts\AuthRepositoryInterface;
use App\Domain\Auth\Contracts\TokenBlacklistInterface;
use App\Infrastructure\Auth\Repositories\EloquentAuthRepository;
use App\Infrastructure\Auth\Services\DragonflyTokenBlacklist;
use Illuminate\Support\ServiceProvider;

final class AuthDomainServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(AuthRepositoryInterface::class, EloquentAuthRepository::class);
        $this->app->bind(TokenBlacklistInterface::class, DragonflyTokenBlacklist::class);

        $this->app->bind(LoginHandler::class, function ($app) {
            return new LoginHandler(
                $app->make(AuthRepositoryInterface::class),
            );
        });

        $this->app->bind(LogoutHandler::class, function ($app) {
            return new LogoutHandler(
                $app->make(TokenBlacklistInterface::class),
            );
        });
    }
}
