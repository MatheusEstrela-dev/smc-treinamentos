<?php

namespace App\Modules\Treinamento\Services;

use App\Modules\Treinamento\DTOs\TreinamentoDTO;
use App\Modules\Treinamento\Models\TreinamentoModel;
use App\Modules\Treinamento\Repositories\TreinamentoRepository; 

class TreinamentoService
{
    public function __construct(
        private readonly TreinamentoRepository $repository,
    ) {}

    public function atualizarEmail(int $id, TreinamentoDTO $dto): TreinamentoModel
    {
        $treinamento = $this->repository->findOrFail($id);

        $treinamento->email = $dto->email;

        $this->repository->save($treinamento);

        return $treinamento;
    }
}
