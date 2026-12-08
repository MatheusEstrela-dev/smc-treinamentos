<?php

namespace App\Modules\Treinamento\DTOs;

use App\Modules\Treinamento\Requests\LancamentoRequest;
use Illuminate\Support\Carbon;

readonly class LancamentoDTO
{
    public function __construct(
        public string $usuarioId,
        public string $tipo,
        public Carbon $dataRealizacao,
        public ?array $metadados,
    ) {}

    public static function fromRequest(LancamentoRequest $request): self
    {
        return new self(
            usuarioId:      (string) auth()->id(),
            tipo:           $request->string('tipo')->upper()->value(),
            dataRealizacao: Carbon::parse($request->input('data_realizacao')),
            metadados:      $request->input('metadados'),
        );
    }
}
