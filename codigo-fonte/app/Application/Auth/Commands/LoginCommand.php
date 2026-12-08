<?php

declare(strict_types=1);

namespace App\Application\Auth\Commands;

final class LoginCommand
{
    public function __construct(
        public readonly string $codigoPessoa,
        public readonly string $password,
        public readonly string $ip,
    ) {}
}
