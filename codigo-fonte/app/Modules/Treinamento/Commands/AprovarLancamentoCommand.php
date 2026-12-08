<?php

namespace App\Modules\Treinamento\Commands;

readonly class AprovarLancamentoCommand
{
    public function __construct(public string $id) {}
}
