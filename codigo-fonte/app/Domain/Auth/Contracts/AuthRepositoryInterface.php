<?php

declare(strict_types=1);

namespace App\Domain\Auth\Contracts;

use App\Models\User;

interface AuthRepositoryInterface
{
    public function findByCodigoPessoa(string $codigoPessoa): ?User;
}
