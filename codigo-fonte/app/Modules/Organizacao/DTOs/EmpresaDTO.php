<?php

namespace App\Modules\Organizacao\DTOs;

use App\Modules\Organizacao\Requests\EmpresaRequest;

readonly class EmpresaDTO
{
    public function __construct(
        public string $codigoEstabelecimento,
        public string $nomeEstabelecimento,
        public ?array $configsPolimorficas,
    ) {}

    public static function fromRequest(EmpresaRequest $request): self
    {
        return new self(
            codigoEstabelecimento: $request->string('codigo_estabelecimento')->trim()->value(),
            nomeEstabelecimento: $request->string('nome_estabelecimento')->trim()->value(),
            configsPolimorficas: $request->input('configs_polimorficas'),
        );
    }
}
