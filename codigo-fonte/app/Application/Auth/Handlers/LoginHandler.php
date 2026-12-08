<?php

declare(strict_types=1);

namespace App\Application\Auth\Handlers;

use App\Application\Auth\Commands\LoginCommand;
use App\Domain\Auth\Contracts\AuthRepositoryInterface;
use App\Domain\Auth\Exceptions\InvalidCredentialsException;
use App\Domain\Auth\Exceptions\TooManyLoginAttemptsException;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Tymon\JWTAuth\Facades\JWTAuth;

final class LoginHandler
{
    public function __construct(
        private readonly AuthRepositoryInterface $authRepository,
    ) {}

    public function handle(LoginCommand $command): string
    {
        $key = 'login:' . $command->ip . '|' . $command->codigoPessoa;

        try {
            if (RateLimiter::tooManyAttempts($key, 5)) {
                throw new TooManyLoginAttemptsException(
                    RateLimiter::availableIn($key)
                );
            }
        } catch (TooManyLoginAttemptsException $e) {
            throw $e;
        } catch (\Throwable $e) {
            Log::warning('RateLimiter indisponível (cache offline): ' . $e->getMessage());
        }

        $user = $this->authRepository->findByCodigoPessoa($command->codigoPessoa);

        if ($user === null || ! Hash::check($command->password, $user->password)) {
            // Dispara evento de falha — dentro de try/catch para não bloquear resposta
            try {
                event(new Failed('jwt', $user, ['cpf' => $command->codigoPessoa]));
            } catch (\Throwable $e) {
                Log::warning('[Auditoria] Falha ao registrar LOGIN_FAILED: ' . $e->getMessage());
            }

            try {
                RateLimiter::hit($key, 60);
            } catch (\Throwable) {
                // cache offline — ignora contagem de tentativas
            }

            throw new InvalidCredentialsException();
        }

        $token = JWTAuth::fromUser($user);

        try {
            RateLimiter::clear($key);
        } catch (\Throwable) {
            // cache offline — ignora limpeza
        }

        // Dispara evento de login bem-sucedido — dentro de try/catch para nunca
        // impedir o login caso a auditoria falhe
        try {
            event(new Login('jwt', $user, false));
        } catch (\Throwable $e) {
            Log::warning('[Auditoria] Falha ao registrar LOGIN: ' . $e->getMessage());
        }

        return $token;
    }
}
