<?php

namespace App\Modules\Treinamento\Handlers\Commands;

use App\Modules\Treinamento\Commands\AprovarLancamentoCommand;
use App\Modules\Treinamento\Models\Lancamento;

class AprovarLancamentoHandler
{
    public function handle(AprovarLancamentoCommand $command): Lancamento
    {
        $lancamento = Lancamento::findOrFail($command->id);

        if ($lancamento->status !== 'PENDENTE') {
            throw new \DomainException('Apenas lançamentos PENDENTES podem ser aprovados.');
        }

        $lancamento->update(['status' => 'APROVADO']);

        return $lancamento->fresh();
    }
}
