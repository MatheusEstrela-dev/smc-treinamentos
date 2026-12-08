<?php

namespace App\Modules\Treinamento\Queries;

readonly class ListarLancamentosQuery
{
    public function __construct(
        public ?string $status = null,
        public ?string $tipo   = null,
    ) {}
}
