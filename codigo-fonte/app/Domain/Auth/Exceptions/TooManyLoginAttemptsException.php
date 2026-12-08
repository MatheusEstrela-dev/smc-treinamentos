<?php

declare(strict_types=1);

namespace App\Domain\Auth\Exceptions;

use RuntimeException;

final class TooManyLoginAttemptsException extends RuntimeException
{
    public function __construct(public readonly int $retryAfterSeconds)
    {
        parent::__construct(
            "Muitas tentativas de login. Tente novamente em {$retryAfterSeconds} segundos."
        );
    }
}
