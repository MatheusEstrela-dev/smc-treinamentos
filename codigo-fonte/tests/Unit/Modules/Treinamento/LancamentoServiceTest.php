<?php

namespace Tests\Unit\Modules\Treinamento;

use App\Models\User;
use App\Modules\Treinamento\DTOs\LancamentoDTO;
use App\Modules\Treinamento\Models\Lancamento;
use App\Modules\Treinamento\Services\LancamentoService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LancamentoServiceTest extends TestCase
{
    use RefreshDatabase;

    private LancamentoService $service;
    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new LancamentoService();
        $this->user = User::factory()->create();
    }

    public function test_criar_lancamento(): void
    {
        $dto = new LancamentoDTO(
            usuarioId: $this->user->id,
            tipo: 'CURSO',
            dataRealizacao: now(),
            metadados: ['carga_horaria' => 8.0, 'instituicao' => 'PUC'],
        );

        $lancamento = $this->service->criar($dto);

        $this->assertInstanceOf(Lancamento::class, $lancamento);
        $this->assertEquals('PENDENTE', $lancamento->status);
    }

    public function test_aprovar_lancamento_muda_status(): void
    {
        $lancamento = Lancamento::create([
            'usuario_id' => $this->user->id,
            'tipo' => 'CURSO',
            'status' => 'PENDENTE',
            'data_realizacao' => now(),
        ]);

        $this->service->aprovar($lancamento->id);

        $this->assertEquals('APROVADO', $lancamento->fresh()->status);
    }

    public function test_rejeitar_lancamento_muda_status(): void
    {
        $lancamento = Lancamento::create([
            'usuario_id' => $this->user->id,
            'tipo' => 'MENTORIA',
            'status' => 'PENDENTE',
            'data_realizacao' => now(),
        ]);

        $this->service->rejeitar($lancamento->id);

        $this->assertEquals('REJEITADO', $lancamento->fresh()->status);
    }
}
