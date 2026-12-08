<?php

namespace Tests\Feature\Modules\Treinamento;

use App\Models\User;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class HistoricoExportarTest extends TestCase
{
    use RefreshDatabase;

    private int $subcategoriaId;
    private int $outraSubcategoriaId;

    protected function setUp(): void
    {
        parent::setUp();

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        Role::firstOrCreate(['name' => 'admin',       'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'gestor',      'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'funcionario', 'guard_name' => 'web']);

        $this->withoutMiddleware(PreventRequestForgery::class);
        $this->seedBaseData();
    }

    public function test_exportar_retorna_csv_com_content_type_correto(): void
    {
        $admin = $this->createUser('ADM-001', 'admin', 100);
        $func  = $this->createUser('FUN-001', 'funcionario', 100);
        $this->createLancamento($func, 'AUTORIZADO', 'CURSO');

        $response = $this->actingAs($admin, 'web')->get('/historico/exportar');

        $response->assertStatus(200);
        $this->assertStringContainsString(
            'text/csv',
            $response->headers->get('Content-Type')
        );
    }

    public function test_exportar_filename_tem_formato_data(): void
    {
        $admin = $this->createUser('ADM-001', 'admin', 100);

        $response = $this->actingAs($admin, 'web')->get('/historico/exportar');

        $disposition = $response->headers->get('Content-Disposition');
        $this->assertMatchesRegularExpression(
            '/lancamentos_\d{4}-\d{2}-\d{2}_\d{6}\.csv/',
            $disposition
        );
    }

    public function test_exportar_csv_tem_utf8_bom_e_cabecalho(): void
    {
        $admin = $this->createUser('ADM-001', 'admin', 100);

        $response = $this->actingAs($admin, 'web')->get('/historico/exportar');

        $content = $response->streamedContent();
        // UTF-8 BOM
        $this->assertStringStartsWith("\xEF\xBB\xBF", $content);
        // Header row: fputcsv quotes fields that contain special chars, check without quotes
        $this->assertStringContainsString('Funcionario', $content);
        $this->assertStringContainsString('Curso', $content);
        $this->assertStringContainsString('Categoria', $content);
        $this->assertStringContainsString('Status', $content);
        $this->assertStringContainsString('Observacao', $content);
        // Separator is semicolon
        $firstLine = explode("\n", ltrim($content, "\xEF\xBB\xBF"))[0];
        $this->assertStringContainsString(';', $firstLine);
    }

    public function test_admin_exporta_lancamentos_de_todas_as_unidades(): void
    {
        $admin   = $this->createUser('ADM-XALL', 'admin', 100);
        $funcSoc = $this->createUser('FUN-XSOC', 'funcionario', 100, 'Func SOC');
        $funcPmg = $this->createUser('FUN-XPMG', 'funcionario', 200, 'Func PMG');

        $this->createLancamento($funcSoc, 'PENDENTE', 'CURSO');
        $this->createLancamento($funcPmg, 'AUTORIZADO', 'MENTORIA');

        $response = $this->actingAs($admin, 'web')->get('/historico/exportar');
        $content  = $response->streamedContent();

        // cod_pessoa values appear in the CSV data rows
        $this->assertStringContainsString('FUN-XSOC', $content);
        $this->assertStringContainsString('FUN-XPMG', $content);
    }

    public function test_gestor_exporta_apenas_lancamentos_das_suas_unidades(): void
    {
        $gestor  = $this->createUser('GES-XSOC', 'gestor', 100);
        $funcSoc = $this->createUser('FUN-XSOC', 'funcionario', 100, 'Func SOC');
        $funcPmg = $this->createUser('FUN-XPMG', 'funcionario', 200, 'Func PMG');

        DB::table('gestor_unidades_seo')->insert([
            'cod_pessoa_gestor' => $gestor->cod_pessoa,
            'cod_unidade_seo'   => 100,
            'created_at'        => now(),
            'updated_at'        => now(),
        ]);

        $this->createLancamento($funcSoc, 'PENDENTE', 'CURSO');
        $this->createLancamento($funcPmg, 'AUTORIZADO', 'CURSO');

        $response = $this->actingAs($gestor, 'web')->get('/historico/exportar');
        $content  = $response->streamedContent();

        $this->assertStringContainsString('FUN-XSOC', $content);
        $this->assertStringNotContainsString('FUN-XPMG', $content);
    }

    public function test_colaborador_exporta_apenas_os_proprios_lancamentos(): void
    {
        $funcA = $this->createUser('FUN-XAAA', 'funcionario', 100, 'Func A');
        $funcB = $this->createUser('FUN-XBBB', 'funcionario', 100, 'Func B');

        $this->createLancamento($funcA, 'PENDENTE', 'CURSO');
        $this->createLancamento($funcB, 'PENDENTE', 'CURSO');

        $response = $this->actingAs($funcA, 'web')->get('/historico/exportar');
        $content  = $response->streamedContent();

        $this->assertStringContainsString('FUN-XAAA', $content);
        $this->assertStringNotContainsString('FUN-XBBB', $content);
    }

    public function test_exportar_com_filtro_status_traz_apenas_registros_filtrados(): void
    {
        $admin = $this->createUser('ADM-XFLT', 'admin', 100);
        $func  = $this->createUser('FUN-XFLT', 'funcionario', 100);

        // Three records with different statuses — we filter for AUTORIZADO only
        $this->createLancamento($func, 'PENDENTE',   'CURSO');
        $this->createLancamento($func, 'AUTORIZADO', 'CURSO');
        $this->createLancamento($func, 'CANCELADO',  'CURSO');

        $response = $this->actingAs($admin, 'web')
            ->get('/historico/exportar?status=AUTORIZADO');
        $content  = $response->streamedContent();

        $lines = array_values(array_filter(
            explode("\n", ltrim($content, "\xEF\xBB\xBF"))
        ));

        // Header + exactly one data row
        $this->assertCount(2, $lines);
        $this->assertStringContainsString('AUTORIZADO', $lines[1]);
    }

    public function test_exportar_com_filtro_tipo_traz_apenas_registros_filtrados(): void
    {
        $admin = $this->createUser('ADM-XTYP', 'admin', 100);
        $func  = $this->createUser('FUN-XTYP', 'funcionario', 100);

        $this->createLancamento($func, 'PENDENTE', 'CURSO');
        $this->createLancamento($func, 'PENDENTE', 'MENTORIA', $this->outraSubcategoriaId);

        $response = $this->actingAs($admin, 'web')
            ->get('/historico/exportar?tipo=CURSO');
        $content  = $response->streamedContent();

        $lines = array_values(array_filter(
            explode("\n", ltrim($content, "\xEF\xBB\xBF"))
        ));

        // Header + exactly one data row
        $this->assertCount(2, $lines);
        $this->assertStringContainsString('CURSO', $lines[1]);
        $this->assertStringNotContainsString('MENTORIA', $lines[1]);
    }

    public function test_exportar_sem_registros_retorna_apenas_cabecalho(): void
    {
        $admin = $this->createUser('ADM-001', 'admin', 100);

        $response = $this->actingAs($admin, 'web')->get('/historico/exportar');
        $content  = $response->streamedContent();

        $lines = array_filter(explode("\n", ltrim($content, "\xEF\xBB\xBF")));
        // Only the header row, no data rows
        $this->assertCount(1, $lines);
    }

    public function test_exportar_requer_autenticacao(): void
    {
        $response = $this->get('/historico/exportar');

        $response->assertRedirect(route('login'));
    }

    private function seedBaseData(): void
    {
        DB::table('estabelecimentos')->insert([
            'cod_estabelecimento'  => 'EST',
            'nome_estabelecimento' => 'Estabelecimento',
            'created_at'           => now(),
            'updated_at'           => now(),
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
            'id' => 1, 'nome_cargo' => 'Analista', 'created_at' => now(), 'updated_at' => now(),
        ]);

        $categoriaId = DB::table('categorias')->insertGetId([
            'nome_categoria' => 'Treinamentos', 'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->subcategoriaId = DB::table('subcategorias')->insertGetId([
            'nome_subcategoria' => 'Power BI', 'id_categoria' => $categoriaId,
            'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->outraSubcategoriaId = DB::table('subcategorias')->insertGetId([
            'nome_subcategoria' => 'Mentoria Liderança', 'id_categoria' => $categoriaId,
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function createUser(string $codPessoa, string $role, int $codUnidadeSeo, string $name = 'Usuario Teste'): User
    {
        $user = User::factory()->create([
            'cod_pessoa'     => $codPessoa,
            'name'           => $name,
            'email'          => strtolower(str_replace('-', '', $codPessoa)) . '@example.test',
            'perfil'         => $role === 'funcionario' ? 'colaborador' : $role,
            'cod_unidade_seo'=> $codUnidadeSeo,
            'id_cargo'       => 1,
        ]);
        $user->assignRole($role);

        return $user;
    }

    private function createLancamento(User $user, string $status, string $tipo, ?int $subcategoriaId = null): int
    {
        return DB::table('lancamentos')->insertGetId([
            'cod_pessoa'      => $user->cod_pessoa,
            'usuario_id'      => $user->id,
            'id_subcategoria' => $subcategoriaId ?? $this->subcategoriaId,
            'carga_horaria'   => 8,
            'tipo'            => $tipo,
            'status'          => $status,
            'data_realizacao' => now()->subDay(),
            'created_at'      => now(),
            'updated_at'      => now(),
        ]);
    }
}
