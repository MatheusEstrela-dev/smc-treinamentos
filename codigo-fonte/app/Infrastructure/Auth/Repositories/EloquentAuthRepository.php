<?php

namespace App\Infrastructure\Auth\Repositories;

use App\Domain\Auth\Contracts\AuthRepositoryInterface;
use App\Models\User;

final class EloquentAuthRepository implements AuthRepositoryInterface
{
    public function findByCodigoPessoa(string $codigoPessoa): ?User
    {
        return User::where('cod_pessoa', $codigoPessoa)->first(); 
    }
}