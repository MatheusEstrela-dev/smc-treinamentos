<?php

namespace App\Modules\Gestores\DTOs;

use App\Modules\Gestores\Requests\GestorRequest;

readonly class GestorDTO
{
    public function __construct(
        public int $userId,
        public array $unidadesSeoIds,
    ) {}

    public static function fromRequest(GestorRequest $request): self
    {
        return new self(
            userId: $request->integer('user_id'),
            unidadesSeoIds: (array) $request->input('unidades_seo_ids', []),
        );
    }
}
