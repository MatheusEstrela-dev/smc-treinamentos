<?php

namespace App\Modules\Treinamento\DTOs;

use App\Modules\Treinamento\Request\TreinamentoRequest;

/**
 * DTO imutável que transporta dados validados da camada HTTP
 * para o Use Case, sem expor o Request ao domínio.
 */
readonly class TreinamentoDTO
{
    public function __construct(
        public string $email,
    ) {}

    public static function fromRequest(TreinamentoRequest $request): self
    {
        return new self(
            email: $request->string('email')->trim()->value(),
        );
    }
}
