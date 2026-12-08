<?php

namespace Tests\Feature\Modules\Treinamento;

use App\Models\User;
use App\Modules\Treinamento\Jobs\ProcessLancamentoCsvJob;
use App\Modules\Usuarios\Events\CsvImportUpdated;
use App\Modules\Usuarios\Models\CsvImport;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class LancamentoCsvImportTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        Role::firstOrCreate(['name' => 'admin',       'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'gestor',      'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'funcionario', 'guard_name' => 'web']);

        $this->withoutMiddleware(PreventRequestForgery::class);
    }

    public function test_admin_pode_iniciar_importacao_csv(): void
    {
        Queue::fake();
        Storage::fake('local');

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $file = UploadedFile::fake()->createWithContent(
            'lancamentos.csv',
            "cod_pessoa;subcategoria;tipo;carga_horaria;data_realizacao\nAB123;Power BI;CURSO;8;2024-01-15\n"
        );

        $response = $this->actingAs($admin, 'web')
            ->post('/lancamentos/csv-import', ['file' => $file]);

        $response->assertStatus(200);
        $response->assertJsonStructure(['import_id']);

        $this->assertDatabaseHas('csv_imports', [
            'filename' => 'lancamentos.csv',
            'status'   => 'pending',
        ]);

        Queue::assertPushed(ProcessLancamentoCsvJob::class);
    }

    public function test_gestor_pode_iniciar_importacao_csv(): void
    {
        Queue::fake();
        Storage::fake('local');

        $gestor = User::factory()->create();
        $gestor->assignRole('gestor');

        $file = UploadedFile::fake()->createWithContent(
            'lancamentos.csv',
            "cod_pessoa;subcategoria;tipo;carga_horaria;data_realizacao\nAB123;Power BI;CURSO;8;2024-01-15\n"
        );

        $response = $this->actingAs($gestor, 'web')
            ->post('/lancamentos/csv-import', ['file' => $file]);

        $response->assertStatus(200);
        $response->assertJsonStructure(['import_id']);
    }

    public function test_funcionario_nao_pode_importar_csv(): void
    {
        $funcionario = User::factory()->create();
        $funcionario->assignRole('funcionario');

        $file = UploadedFile::fake()->createWithContent(
            'lancamentos.csv', "cod_pessoa;subcategoria;tipo;carga_horaria;data_realizacao\n"
        );

        $response = $this->actingAs($funcionario, 'web')
            ->post('/lancamentos/csv-import', ['file' => $file]);

        $response->assertForbidden();
    }

    public function test_upload_sem_arquivo_falha_validacao(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin, 'web')
            ->post('/lancamentos/csv-import', []);

        $response->assertSessionHasErrors(['file']);
    }

    public function test_upload_com_arquivo_invalido_falha_validacao(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $file = UploadedFile::fake()->create('relatorio.xlsx', 100, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        $response = $this->actingAs($admin, 'web')
            ->post('/lancamentos/csv-import', ['file' => $file]);

        $response->assertSessionHasErrors(['file']);
    }

    public function test_admin_pode_listar_importacoes_de_lancamentos(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        CsvImport::create([
            'user_id'        => $admin->id,
            'filename'       => 'lancamentos_jan.csv',
            'status'         => 'done',
            'file_path'      => 'csv_uploads/done.csv',
            'processed_rows' => 42,
        ]);

        $response = $this->actingAs($admin, 'web')
            ->get('/lancamentos/csv-import');

        $response->assertStatus(200);
        $response->assertJsonStructure(['data', 'current_page', 'total']);
    }

    public function test_listagem_retorna_apenas_importacoes_do_usuario_autenticado(): void
    {
        $adminA = User::factory()->create(['email' => 'admin-a@test.test']);
        $adminA->assignRole('admin');

        $adminB = User::factory()->create(['email' => 'admin-b@test.test']);
        $adminB->assignRole('admin');

        CsvImport::create([
            'user_id' => $adminA->id, 'filename' => 'de-a.csv',
            'status' => 'done', 'file_path' => 'csv_uploads/a.csv',
        ]);
        CsvImport::create([
            'user_id' => $adminB->id, 'filename' => 'de-b.csv',
            'status' => 'pending', 'file_path' => 'csv_uploads/b.csv',
        ]);

        $response = $this->actingAs($adminA, 'web')->get('/lancamentos/csv-import');
        $data     = $response->json('data');

        $this->assertCount(1, $data);
        $this->assertEquals('de-a.csv', $data[0]['filename']);
    }

    public function test_job_chama_python_api_com_target_table_lancamentos(): void
    {
        Storage::fake('local');
        Event::fake();

        Http::fake([
            'http://smc-python-api:8000/csv/process' => Http::response([
                'status'    => 'done',
                'import_id' => 1,
                'total'     => 10,
                'processed' => 9,
                'errors'    => 1,
                'skipped'   => 0,
            ], 200),
        ]);

        $user   = User::factory()->create();
        $import = CsvImport::create([
            'user_id'  => $user->id,
            'filename' => 'lancamentos.csv',
            'status'   => 'pending',
            'file_path'=> 'csv_uploads/lancamentos.csv',
        ]);

        Storage::disk('local')->put('csv_uploads/lancamentos.csv', "cod_pessoa;subcategoria;tipo;carga_horaria;data_realizacao\n");

        ProcessLancamentoCsvJob::dispatchSync($import->id);

        $import->refresh();
        $this->assertEquals('done', $import->status);
        $this->assertEquals(10, $import->total_rows);
        $this->assertEquals(9, $import->processed_rows);
        $this->assertEquals(1, $import->error_rows);

        Event::assertDispatched(CsvImportUpdated::class);

        // Arquivo deve ser removido após processamento
        Storage::disk('local')->assertMissing('csv_uploads/lancamentos.csv');

        // Verifica que o target_table correto foi enviado (multipart body)
        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/csv/process')
                && str_contains($request->body(), 'lancamentos');
        });
    }

    public function test_job_marca_failed_quando_python_api_retorna_erro(): void
    {
        Storage::fake('local');
        Event::fake();

        Http::fake([
            'http://smc-python-api:8000/csv/process' => Http::response('Internal Server Error', 500),
        ]);

        $user   = User::factory()->create();
        $import = CsvImport::create([
            'user_id'  => $user->id,
            'filename' => 'lancamentos.csv',
            'status'   => 'pending',
            'file_path'=> 'csv_uploads/lancamentos.csv',
        ]);

        Storage::disk('local')->put('csv_uploads/lancamentos.csv', "cod_pessoa;subcategoria;tipo;carga_horaria;data_realizacao\n");

        ProcessLancamentoCsvJob::dispatchSync($import->id);

        $import->refresh();
        $this->assertEquals('failed', $import->status);
        $this->assertNotNull($import->error_message);
    }
}
