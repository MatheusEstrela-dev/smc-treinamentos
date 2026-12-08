<?php

namespace App\Domain\Auth\Exceptions;

use RuntimeException;

final class InvalidResetTokenException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Link de redefinição inválido ou expirado.');
    }
}
