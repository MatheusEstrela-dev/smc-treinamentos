<?php

namespace App\Modules\Treinamento\Commands;

readonly class RemoverLancamentoCommand
{
    public function __construct(public string $id) {}
}
