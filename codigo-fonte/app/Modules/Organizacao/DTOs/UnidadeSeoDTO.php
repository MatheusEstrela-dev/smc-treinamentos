<?php

namespace App\Modules\Organizacao\DTOs;

use App\Modules\Organizacao\Requests\UnidadeSeoRequest;

readonly class UnidadeSeoDTO
{
    public function __construct(
        public string $empresaId,
        public string $descricaoSeo,      // ✅ era nomeUnidade
        public string $siglaLocalizacao,  // ✅ era codigoUnidade
    ) {}

    public static function fromRequest(UnidadeSeoRequest $request): self
    {
        return new self(
            empresaId:       $request->input('empresa_id'),
            descricaoSeo:    $request->string('descricao_seo')->trim()->value(),    // ✅
            siglaLocalizacao: $request->string('sigla_localizacao')->trim()->value(), // ✅
        );
    }
}