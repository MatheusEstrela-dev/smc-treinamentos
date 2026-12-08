<?php

namespace App\Modules\Organizacao\Services;

use App\Modules\Organizacao\DTOs\EmpresaDTO;
use App\Modules\Organizacao\Models\Empresa;
use Illuminate\Database\Eloquent\Collection;

class EmpresaService
{
    public function listar(): Collection
    {
        return Empresa::all();
    }

    public function buscar(string $id): Empresa
    {
        return Empresa::findOrFail($id);
    }

    public function criar(EmpresaDTO $dto): Empresa
    {
        return Empresa::create([
            'codigo_estabelecimento' => $dto->codigoEstabelecimento,
            'nome_estabelecimento'   => $dto->nomeEstabelecimento,
            'configs_polimorficas'   => $dto->configsPolimorficas,
        ]);
    }

    public function atualizar(string $id, EmpresaDTO $dto): Empresa
    {
        $empresa = $this->buscar($id);
        $empresa->update([
            'codigo_estabelecimento' => $dto->codigoEstabelecimento,
            'nome_estabelecimento'   => $dto->nomeEstabelecimento,
            'configs_polimorficas'   => $dto->configsPolimorficas,
        ]);
        return $empresa->fresh();
    }

    public function remover(string $id): void
    {
        $this->buscar($id)->delete();
    }
}
