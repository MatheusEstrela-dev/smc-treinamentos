<?php

namespace Tests\Feature\Modules\Treinamento;

use App\Models\User;
use App\Modules\Treinamento\Models\Lancamento;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LancamentoTest extends TestCase
{
    use RefreshDatabase;

    public function test_funcionario_pode_criar_lancamento(): void
    {
        $user = User::factory()->create(['perfil' => 'colaborador']);

        $response = $this->actingAs($user)->post('/lancamentos', [
            'tipo'            => 'CURSO',
            'data_realizacao' => now()->subDay()->format('Y-m-d'),
            'metadados'       => ['carga_horaria' => 4.0, 'instituicao' => 'PUC'],
        ]);

        $response->assertRedirect(route('lancamentos.index'));
        $this->assertDatabaseHas('lancamentos', ['tipo' => 'CURSO', 'status' => 'PENDENTE']);
    }

    public function test_gestor_pode_aprovar_lancamento(): void
    {
        $gestor = User::factory()->create(['perfil' => 'gestor']);
        $user   = User::factory()->create(['perfil' => 'colaborador']);
        $lancamento = Lancamento::create([
            'usuario_id' => $user->id, 'tipo' => 'CURSO',
            'status' => 'PENDENTE', 'data_realizacao' => now(),
        ]);

        $response = $this->actingAs($gestor)->post("/lancamentos/{$lancamento->id}/aprovar");

        $response->assertRedirect();
        $this->assertEquals('APROVADO', $lancamento->fresh()->status);
    }
}
