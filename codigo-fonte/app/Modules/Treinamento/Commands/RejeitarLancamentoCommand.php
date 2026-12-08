<?php

namespace App\Modules\Treinamento\Commands;

readonly class RejeitarLancamentoCommand
{
    public function __construct(public string $id) {}
}
