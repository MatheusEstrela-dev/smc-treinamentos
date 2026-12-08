<?php

namespace App\Application\Auth\Commands;

final class LogoutCommand
{
    public function __construct(
        public readonly string $token,
    ) {}
}
