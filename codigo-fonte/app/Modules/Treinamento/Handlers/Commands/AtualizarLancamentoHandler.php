<?php

namespace App\Modules\Treinamento\Handlers\Commands;

use App\Modules\Treinamento\Commands\AtualizarLancamentoCommand;
use App\Modules\Treinamento\Models\Lancamento;

class AtualizarLancamentoHandler
{
    public function handle(AtualizarLancamentoCommand $command): Lancamento
    {
        $lancamento = Lancamento::findOrFail($command->id);

        if ($lancamento->status !== 'PENDENTE') {
            throw new \DomainException('Apenas lançamentos PENDENTES podem ser editados.');
        }

        $lancamento->update([
            'tipo'            => $command->tipo,
            'metadados'       => $command->metadados,
            'data_realizacao' => $command->dataRealizacao,
        ]);

        return $lancamento->fresh();
    }
}
