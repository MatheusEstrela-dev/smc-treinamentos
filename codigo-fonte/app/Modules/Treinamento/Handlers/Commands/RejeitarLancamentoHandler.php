<?php

namespace App\Modules\Treinamento\Handlers\Commands;

use App\Modules\Treinamento\Commands\RejeitarLancamentoCommand;
use App\Modules\Treinamento\Models\Lancamento;

class RejeitarLancamentoHandler
{
    public function handle(RejeitarLancamentoCommand $command): Lancamento
    {
        $lancamento = Lancamento::findOrFail($command->id);

        if ($lancamento->status !== 'PENDENTE') {
            throw new \DomainException('Apenas lançamentos PENDENTES podem ser rejeitados.');
        }

        $lancamento->update(['status' => 'REJEITADO']);

        return $lancamento->fresh();
    }
}
