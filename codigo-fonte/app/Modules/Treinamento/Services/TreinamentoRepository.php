<?php

namespace App\Modules\Treinamento\Services;

use App\Modules\Treinamento\Models\TreinamentoModel;

class TreinamentoRepository
{
    public function findOrFail(int $id): TreinamentoModel
    {
        /** @var TreinamentoModel */
        return TreinamentoModel::findOrFail($id);
    }

    public function save(TreinamentoModel $treinamento): void
    {
        $treinamento->save();
    }
}
