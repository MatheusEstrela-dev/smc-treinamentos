<?php

namespace App\Modules\Organizacao\DTOs;

use App\Modules\Organizacao\Requests\PerfilRequest;

readonly class PerfilDTO
{
    public function __construct(
        public string $nome,
        public int    $nivelHierarquico,
        public ?array $permissoes,
    ) {}

    public static function fromRequest(PerfilRequest $request): self
    {
        return new self(
            nome:             $request->string('nome')->trim()->value(),
            nivelHierarquico: (int) $request->input('nivel_hierarquico'),
            permissoes:       $request->input('permissoes'),
        );
    }
}
