<?php

namespace App\Modules\Treinamento\Commands;

use Illuminate\Support\Carbon;

readonly class AtualizarLancamentoCommand
{
    public function __construct(
        public string  $id,
        public string  $tipo,
        public Carbon  $dataRealizacao,
        public ?array  $metadados = null,
    ) {}
}
