<?php

namespace App\Modules\Treinamento\Handlers\Commands;

use App\Modules\Treinamento\Commands\RemoverLancamentoCommand;
use App\Modules\Treinamento\Models\Lancamento;

class RemoverLancamentoHandler
{
    public function handle(RemoverLancamentoCommand $command): void
    {
        Lancamento::findOrFail($command->id)->delete();
    }
}
