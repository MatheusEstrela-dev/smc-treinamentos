<?php

namespace App\Modules\Gestores\Services;

use App\Models\User;
use App\Modules\Gestores\DTOs\GestorDTO;
use Illuminate\Database\Eloquent\Collection;

class GestorService
{
    public function listar(?string $q = null, ?string $setor = null): Collection
    {
        $query = User::role('gestor')->with('unidadesGerenciadas');

        if ($q) {
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'like', "%{$q}%")
                    ->orWhere('cod_pessoa', 'like', "%{$q}%");
            });
        }

        if ($setor) {
            $query->whereHas('unidadesGerenciadas', fn ($sub) => $sub->where('unidades_seo.cod_unidade_seo', $setor));
        }

        return $query->get();
    }

    public function buscar(int $id): User
    {
        return User::role('gestor')->with('unidadesGerenciadas')->findOrFail($id);
    }

    public function criar(GestorDTO $dto): User
    {
        $user = User::findOrFail($dto->userId);

        if ($user->hasRole('gestor')) {
            abort(422, 'Usuário já possui o perfil de gestor.');
        }

        $user->assignRole('gestor');
        $user->unidadesGerenciadas()->sync($dto->unidadesSeoIds);
        return $user->load('unidadesGerenciadas');
    }

    public function atualizar(int $id, GestorDTO $dto): User
    {
        $user = User::role('gestor')->findOrFail($id);
        $user->unidadesGerenciadas()->sync($dto->unidadesSeoIds);
        return $user->load('unidadesGerenciadas');
    }

    public function remover(int $id): void
    {
        $user = User::role('gestor')->findOrFail($id);
        $user->removeRole('gestor');
        $user->unidadesGerenciadas()->sync([]);
    }
}
