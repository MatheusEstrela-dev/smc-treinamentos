<?php

namespace App\Modules\Treinamento\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Treinamento\DTOs\TreinamentoDTO;
use App\Modules\Treinamento\Request\TreinamentoRequest;
use App\Modules\Treinamento\Services\TreinamentoService;
use Illuminate\Http\JsonResponse;

/**
 * Controller fino — mapeia HTTP → Use Case → resposta.
 * Sem lógica de negócio aqui.
 */
class TreinamentoController extends Controller
{
    public function __construct(
        private readonly TreinamentoService $service,
    ) {}

    public function update(TreinamentoRequest $request, int $id): JsonResponse
    {
        $dto = TreinamentoDTO::fromRequest($request);

        $treinamento = $this->service->atualizarEmail($id, $dto);

        return response()->json([
            'id'    => $treinamento->id,
            'email' => $treinamento->email,
        ]);
    }
}
