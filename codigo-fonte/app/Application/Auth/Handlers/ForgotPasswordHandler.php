<?php

namespace App\Application\Auth\Handlers;

use App\Application\Auth\Commands\ForgotPasswordCommand;
use App\Domain\Auth\Contracts\AuthRepositoryInterface;
use App\Infrastructure\Mail\ResendMailService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class ForgotPasswordHandler
{
    public function __construct(
        private readonly AuthRepositoryInterface $authRepository,
        private readonly ResendMailService $mailer,
    ) {}

    public function handle(ForgotPasswordCommand $command): void
    {
        $user = $this->authRepository->findByCodigoPessoa($command->codigoPessoa);

        if ($user === null || empty($user->email)) {
            return;
        }

        $token = Str::random(64);

        DB::table('password_reset_tokens')->upsert(
            [
                'email'      => $user->email,
                'token'      => $token,
                'created_at' => now(),
            ],
            uniqueBy: ['email'],
            update:   ['token', 'created_at'],
        );

        $resetUrl = url('/reset-password/' . $token);

        $this->mailer->sendPasswordReset($user->email, $user->name, $resetUrl);
    }
}
