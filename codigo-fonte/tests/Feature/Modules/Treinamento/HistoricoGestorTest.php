<?php

namespace Tests\Feature\Modules\Treinamento;

use App\Models\User;
use Illuminate\Foundation\Http\Middleware\PreventRequestsDuringMaintenance;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class HistoricoGestorTest extends TestCase
{
    use RefreshDatabase;

    private int $subcategoriaId;

    protected function setUp(): void
    {
        parent::setUp();

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'gestor', 'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'funcionario', 'guard_name' => 'web']);

        $this->withoutMiddleware(PreventRequestsDuringMaintenance::class);
        $this->seedBaseData();
    }

    public function test_gestor_visualiza_apenas_lancamentos_das_suas_unidades_seo(): void
    {
        $gestor = $this->createUser('GES-SOC', 'gestor', 100);
        $funcionarioSoc = $this->createUser('FUN-SOC', 'funcionario', 100, 'Funcionario SOC');
        $funcionarioPmg = $this->createUser('FUN-PMG', 'funcionario', 200, 'Funcionario PMG');

        DB::table('gestor_unidades_seo')->insert([
            'cod_pessoa_gestor' => $gestor->cod_pessoa,
            'cod_unidade_seo' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $lancamentoSoc = $this->createLancamento($funcionarioSoc, 'PENDENTE');
        $lancamentoPmg = $this->createLancamento($funcionarioPmg, 'AUTORIZADO');

        $response = $this->actingAs($gestor, 'web')->get('/historico');

        $response->assertOk();

        $props = $this->props($response);
        $ids = collect($props['lancamentos']['data'])->pluck('id')->all();

        $this->assertSame('gestor', $props['modo']);
        $this->assertTrue($props['podeGerenciar']);
        $this->assertSame([$lancamentoSoc], $ids);
        $this->assertNotContains($lancamentoPmg, $ids);
    }

    public function test_gestor_altera_status_somente_dentro_do_escopo(): void
    {
        $gestor = $this->createUser('GES-SOC', 'gestor', 100);
        $funcionarioSoc = $this->createUser('FUN-SOC', 'funcionario', 100);
        $funcionarioPmg = $this->createUser('FUN-PMG', 'funcionario', 200);

        DB::table('gestor_unidades_seo')->insert([
            'cod_pessoa_gestor' => $gestor->cod_pessoa,
            'cod_unidade_seo' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $lancamentoSoc = $this->createLancamento($funcionarioSoc, 'PENDENTE');
        $lancamentoPmg = $this->createLancamento($funcionarioPmg, 'PENDENTE');

        $this->actingAs($gestor, 'web')
            ->patch("/historico/lancamentos/{$lancamentoSoc}/status", ['status' => 'AUTORIZADO'])
            ->assertRedirect(route('historico.index'));

        $this->assertDatabaseHas('lancamentos', [
            'id' => $lancamentoSoc,
            'status' => 'AUTORIZADO',
        ]);

        $this->actingAs($gestor, 'web')
            ->patch("/historico/lancamentos/{$lancamentoPmg}/status", ['status' => 'CANCELADO'])
            ->assertNotFound();

        $this->assertDatabaseHas('lancamentos', [
            'id' => $lancamentoPmg,
            'status' => 'PENDENTE',
        ]);
    }

    public function test_gestor_exclui_apenas_o_registro_de_lancamento(): void
    {
        $gestor = $this->createUser('GES-SOC', 'gestor', 100);
        $funcionario = $this->createUser('FUN-SOC', 'funcionario', 100);

        DB::table('gestor_unidades_seo')->insert([
            'cod_pessoa_gestor' => $gestor->cod_pessoa,
            'cod_unidade_seo' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $lancamento = $this->createLancamento($funcionario, 'PENDENTE');

        $this->actingAs($gestor, 'web')
            ->delete("/historico/lancamentos/{$lancamento}")
            ->assertRedirect(route('historico.index'));

        $this->assertDatabaseMissing('lancamentos', ['id' => $lancamento]);
        $this->assertDatabaseHas('users', ['id' => $funcionario->id]);
    }

    public function test_admin_e_funcionario_visualizam_historico_real_sem_dados_ficticios(): void
    {
        $admin = $this->createUser('ADM-001', 'admin', 100);
        $funcionarioSoc = $this->createUser('FUN-SOC', 'funcionario', 100, 'Funcionario SOC');
        $funcionarioPmg = $this->createUser('FUN-PMG', 'funcionario', 200, 'Funcionario PMG');

        $lancamentoSoc = $this->createLancamento($funcionarioSoc, 'PENDENTE');
        $lancamentoPmg = $this->createLancamento($funcionarioPmg, 'CANCELADO');

        $adminResponse = $this->actingAs($admin, 'web')->get('/historico');
        $adminResponse->assertOk();

        $adminProps = $this->props($adminResponse);
        $adminIds = collect($adminProps['lancamentos']['data'])->pluck('id')->sort()->values()->all();

        $this->assertFalse($adminProps['podeGerenciar']);
        $this->assertSame([$lancamentoSoc, $lancamentoPmg], $adminIds);

        $funcionarioResponse = $this->actingAs($funcionarioSoc, 'web')->get('/historico');
        $funcionarioResponse->assertOk();

        $funcionarioProps = $this->props($funcionarioResponse);
        $funcionarioIds = collect($funcionarioProps['lancamentos']['data'])->pluck('id')->all();

        $this->assertFalse($funcionarioProps['podeGerenciar']);
        $this->assertSame([$lancamentoSoc], $funcionarioIds);
    }

    private function seedBaseData(): void
    {
        DB::table('estabelecimentos')->insert([
            'cod_estabelecimento' => 'EST',
            'nome_estabelecimento' => 'Estabelecimento',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('localizacoes')->insert([
            ['sigla_localizacao' => 'SOC', 'cod_estabelecimento' => 'EST', 'created_at' => now(), 'updated_at' => now()],
            ['sigla_localizacao' => 'PMG', 'cod_estabelecimento' => 'EST', 'created_at' => now(), 'updated_at' => now()],
        ]);

        DB::table('unidades_seo')->insert([
            ['cod_unidade_seo' => 100, 'descricao_seo' => 'Unidade SOC', 'sigla_localizacao' => 'SOC', 'created_at' => now(), 'updated_at' => now()],
            ['cod_unidade_seo' => 200, 'descricao_seo' => 'Unidade PMG', 'sigla_localizacao' => 'PMG', 'created_at' => now(), 'updated_at' => now()],
        ]);

        DB::table('cargos')->insert([
            'id' => 1,
            'nome_cargo' => 'Analista',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $categoriaId = DB::table('categorias')->insertGetId([
            'nome_categoria' => 'Treinamentos',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->subcategoriaId = DB::table('subcategorias')->insertGetId([
            'nome_subcategoria' => 'Power BI',
            'id_categoria' => $categoriaId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createUser(string $codPessoa, string $role, int $codUnidadeSeo, string $name = 'Usuario Teste'): User
    {
        $user = User::factory()->create([
            'cod_pessoa' => $codPessoa,
            'name' => $name,
            'email' => strtolower($codPessoa) . '@example.test',
            'perfil' => $role === 'funcionario' ? 'colaborador' : $role,
            'cod_unidade_seo' => $codUnidadeSeo,
            'id_cargo' => 1,
        ]);

        $user->assignRole($role);

        return $user;
    }

    private function createLancamento(User $user, string $status): int
    {
        return DB::table('lancamentos')->insertGetId([
            'cod_pessoa' => $user->cod_pessoa,
            'usuario_id' => $user->id,
            'id_subcategoria' => $this->subcategoriaId,
            'carga_horaria' => 8,
            'tipo' => 'CURSO',
            'status' => $status,
            'data_realizacao' => now()->subDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function props($response): array
    {
        return $response->viewData('page')['props'];
    }
}
