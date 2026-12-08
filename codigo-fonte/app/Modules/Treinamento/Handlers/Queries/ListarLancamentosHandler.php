<?php

namespace App\Modules\Treinamento\Handlers\Queries;

use App\Modules\Treinamento\Models\Lancamento;
use App\Modules\Treinamento\Queries\ListarLancamentosQuery;
use Illuminate\Database\Eloquent\Collection;

class ListarLancamentosHandler
{
    public function handle(ListarLancamentosQuery $query): Collection
    {
        return Lancamento::with('usuario')
            ->when($query->status, fn($q) => $q->where('status', $query->status))
            ->when($query->tipo,   fn($q) => $q->where('tipo', $query->tipo))
            ->latest()
            ->get();
    }
}
