<?php

namespace Tests\Feature\Modules\Auditoria;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuditoriaLogTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_pode_listar_auditoria(): void
    {
        $admin = User::factory()->create(['perfil' => 'admin']);

        $response = $this->actingAs($admin)->get('/auditoria');

        $response->assertStatus(200);
    }

    public function test_nao_admin_nao_pode_acessar_auditoria(): void
    {
        $gestor = User::factory()->create(['perfil' => 'gestor']);

        $response = $this->actingAs($gestor)->get('/auditoria');

        $response->assertStatus(403);
    }

    public function test_filtrar_por_event(): void
    {
        $admin = User::factory()->create(['perfil' => 'admin']);

        $response = $this->actingAs($admin)->get('/auditoria?event=INSERT');

        $response->assertStatus(200);
    }
}
