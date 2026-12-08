<?php

namespace App\Modules\Organizacao\Services;

use App\Modules\Organizacao\DTOs\UnidadeSeoDTO;
use App\Modules\Organizacao\Models\UnidadeSeo;
use Illuminate\Database\Eloquent\Collection;

class UnidadeSeoService
{
    public function listar(): Collection
    {
        return UnidadeSeo::with('empresa')->get();
    }

    public function buscar(string $id): UnidadeSeo
    {
        return UnidadeSeo::findOrFail($id);
    }

    public function criar(UnidadeSeoDTO $dto): UnidadeSeo
    {
        return UnidadeSeo::create([
            'empresa_id'    => $dto->empresaId,
            'nome_unidade'  => $dto->nomeUnidade,
            'codigo_unidade' => $dto->codigoUnidade,
        ]);
    }

    public function atualizar(string $id, UnidadeSeoDTO $dto): UnidadeSeo
    {
        $unidade = $this->buscar($id);
        $unidade->update([
            'empresa_id'    => $dto->empresaId,
            'nome_unidade'  => $dto->nomeUnidade,
            'codigo_unidade' => $dto->codigoUnidade,
        ]);
        return $unidade->fresh();
    }

    public function remover(string $id): void
    {
        $this->buscar($id)->delete();
    }
}
