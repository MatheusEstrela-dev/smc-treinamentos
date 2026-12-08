<?php

namespace App\Modules\Organizacao\DTOs;

use App\Modules\Organizacao\Requests\LocalizacaoRequest;

readonly class LocalizacaoDTO
{
    public function __construct(
        public string  $localizavelId,
        public string  $localizavelType,
        public string  $codLocalizacao,
        public ?string $coordenadas,
    ) {}

    public static function fromRequest(LocalizacaoRequest $request): self
    {
        return new self(
            localizavelId:   $request->input('localizavel_id'),
            localizavelType: $request->input('localizavel_type'),
            codLocalizacao:  $request->string('cod_localizacao')->trim()->value(),
            coordenadas:     $request->input('coordenadas'),
        );
    }
}
