<?php

namespace App\Modules\Usuarios\Services;

use App\Models\User;
use App\Modules\Usuarios\DTOs\UsuarioDTO;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;

class UsuarioService
{
    public function listar(array $filtros = []): LengthAwarePaginator
    {
        $query = User::with('unidadeSeo', 'cargo', 'roles');

        // Busca geral: nome ou cod_pessoa
        if (!empty($filtros['q'])) {
            $q = $filtros['q'];
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'ilike', "%{$q}%")
                    ->orWhere('cod_pessoa', 'ilike', "%{$q}%");
            });
        }

        // Filtro por cargo (id_cargo)
        if (!empty($filtros['cargo'])) {
            $query->where('id_cargo', $filtros['cargo']);
        }

        // Filtro por setor (cod_unidade_seo)
        if (!empty($filtros['setor'])) {
            $query->where('cod_unidade_seo', $filtros['setor']);
        }

        // Filtro por situação
        if (!empty($filtros['situacao'])) {
            $query->where('situacao', $filtros['situacao']);
        }

        return $query
            ->orderBy('name')
            ->paginate(20)
            ->through(function ($u) {
                $u->setRelation('roles', $u->getRoleNames());
                return $u;
            });
    }

    public function buscar(int|string $id): User
    {
        return User::with('unidadeSeo', 'cargo')->findOrFail($id);
    }

    public function criar(UsuarioDTO $dto): User
    {
        $data = [
            'name'            => $dto->name,
            'email'           => $dto->email,
            'cod_pessoa'      => $dto->codPessoa,
            'perfil'          => $dto->perfil,
            'id_cargo'        => $dto->idCargo,
            'cod_unidade_seo' => $dto->codUnidadeSeo,
            'password'        => Hash::make($dto->password),
        ];

        $user = User::create($data);
        $user->assignRole($dto->role);

        return $user;
    }

    public function atualizar(int|string $id, UsuarioDTO $dto): User
    {
        $user = User::findOrFail($id);

        $data = [
            'name'            => $dto->name,
            'email'           => $dto->email,
            'cod_pessoa'      => $dto->codPessoa,
            'perfil'          => $dto->perfil,
            'id_cargo'        => $dto->idCargo,
            'cod_unidade_seo' => $dto->codUnidadeSeo,
        ];

        if ($dto->password !== null) {
            $data['password'] = Hash::make($dto->password);
        }

        $user->update($data);
        $user->syncRoles([$dto->role]);

        return $user->load('unidadeSeo', 'cargo');
    }

    public function remover(int|string $id): void
    {
        User::findOrFail($id)->delete();
    }

    public function removerMuitos(array $ids): int
    {
        return User::whereIn('id', $ids)->delete();
    }
}