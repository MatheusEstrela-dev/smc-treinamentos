<?php

namespace App\Modules\Organizacao\Services;

use App\Modules\Organizacao\DTOs\PerfilDTO;
use App\Modules\Organizacao\Models\Perfil;
use Illuminate\Database\Eloquent\Collection;

class PerfilService
{
    public function listar(): Collection
    {
        return Perfil::all();
    }

    public function buscar(string $id): Perfil
    {
        return Perfil::findOrFail($id);
    }

    public function criar(PerfilDTO $dto): Perfil
    {
        return Perfil::create([
            'nome'             => $dto->nome,
            'nivel_hierarquico' => $dto->nivelHierarquico,
            'permissoes'       => $dto->permissoes,
        ]);
    }

    public function atualizar(string $id, PerfilDTO $dto): Perfil
    {
        $perfil = $this->buscar($id);
        $perfil->update([
            'nome'             => $dto->nome,
            'nivel_hierarquico' => $dto->nivelHierarquico,
            'permissoes'       => $dto->permissoes,
        ]);
        return $perfil->fresh();
    }

    public function remover(string $id): void
    {
        $this->buscar($id)->delete();
    }
}
