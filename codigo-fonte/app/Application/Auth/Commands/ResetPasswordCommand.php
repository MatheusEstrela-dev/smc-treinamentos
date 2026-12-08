<?php

namespace App\Application\Auth\Commands;

final class ResetPasswordCommand
{
    public function __construct(
        public readonly string $token,
        public readonly string $password,
    ) {}
}
