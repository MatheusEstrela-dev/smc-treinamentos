<?php

namespace App\Application\Auth\Commands;

final class ForgotPasswordCommand
{
    public function __construct(
        public readonly string $codigoPessoa,
    ) {}
}
