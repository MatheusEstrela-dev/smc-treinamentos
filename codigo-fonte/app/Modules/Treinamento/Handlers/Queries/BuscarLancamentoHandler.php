<?php

namespace App\Modules\Treinamento\Handlers\Queries;

use App\Modules\Treinamento\Models\Lancamento;
use App\Modules\Treinamento\Queries\BuscarLancamentoQuery;

class BuscarLancamentoHandler
{
    public function handle(BuscarLancamentoQuery $query): Lancamento
    {
        return Lancamento::with('usuario')->findOrFail($query->id);
    }
}
