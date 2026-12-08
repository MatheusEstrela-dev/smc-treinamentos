<?php

namespace App\Modules\Organizacao\Services;

use App\Modules\Organizacao\DTOs\LocalizacaoDTO;
use App\Modules\Organizacao\Models\Localizacao;
use Illuminate\Database\Eloquent\Collection;

class LocalizacaoService
{
    public function listar(): Collection
    {
        return Localizacao::all();
    }

    public function buscar(string $id): Localizacao
    {
        return Localizacao::findOrFail($id);
    }

    public function criar(LocalizacaoDTO $dto): Localizacao
    {
        return Localizacao::create([
            'localizavel_id'   => $dto->localizavelId,
            'localizavel_type' => $dto->localizavelType,
            'cod_localizacao'  => $dto->codLocalizacao,
            'coordenadas'      => $dto->coordenadas,
        ]);
    }

    public function atualizar(string $id, LocalizacaoDTO $dto): Localizacao
    {
        $loc = $this->buscar($id);
        $loc->update([
            'cod_localizacao' => $dto->codLocalizacao,
            'coordenadas'     => $dto->coordenadas,
        ]);
        return $loc->fresh();
    }

    public function remover(string $id): void
    {
        $this->buscar($id)->delete();
    }
}
