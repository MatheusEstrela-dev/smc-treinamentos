<?php

namespace App\Modules\Treinamento\Commands;

use Illuminate\Support\Carbon;

readonly class CriarLancamentoCommand
{
    public function __construct(
        public string  $usuarioId,
        public string  $tipo,
        public Carbon  $dataRealizacao,
        public ?array  $metadados = null,
        public ?string $codPessoa = null,
    ) {}
}
