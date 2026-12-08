<?php
// tests/Feature/Modules/Usuarios/CsvImportTest.php

namespace Tests\Feature\Modules\Usuarios;

use App\Models\User;
use App\Modules\Usuarios\Models\CsvImport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CsvImportTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Garante que os roles existem (Spatie Permission usa cache)
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'admin',       'guard_name' => 'web']);
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'gestor',      'guard_name' => 'web']);
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'funcionario', 'guard_name' => 'web']);
        // Desabilita CSRF para todos os testes desta classe (rotas web usam PreventRequestForgery)
        $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class);
    }

    public function test_csv_import_pode_ser_criado_no_banco(): void
    {
        $user = User::factory()->create();

        $import = CsvImport::create([
            'user_id'  => $user->id,
            'filename' => 'usuarios.csv',
            'status'   => 'pending',
            'file_path'=> 'csv_uploads/test.csv',
        ]);

        $this->assertDatabaseHas('csv_imports', [
            'filename' => 'usuarios.csv',
            'status'   => 'pending',
        ]);
        $this->assertNull($import->total_rows);
        $this->assertEquals(0, $import->processed_rows);
        $this->assertEquals(0, $import->error_rows);
        $this->assertEquals(0, $import->skipped_rows);
    }

    public function test_upload_sem_arquivo_falha_validacao(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        // actingAs($user, 'web') funciona com auth.jwt em contexto de teste
        $response = $this->actingAs($admin, 'web')->post('/usuarios/csv-import', []);

        $response->assertSessionHasErrors(['file']);
    }

    public function test_upload_com_arquivo_invalido_falha_validacao(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $file = \Illuminate\Http\UploadedFile::fake()->create('foto.png', 100, 'image/png');

        $response = $this->actingAs($admin, 'web')
            ->post('/usuarios/csv-import', ['file' => $file]);

        $response->assertSessionHasErrors(['file']);
    }

    public function test_admin_pode_iniciar_importacao_csv(): void
    {
        \Illuminate\Support\Facades\Queue::fake();
        \Illuminate\Support\Facades\Storage::fake('local');

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $file = \Illuminate\Http\UploadedFile::fake()->createWithContent(
            'usuarios.csv',
            "codigo_pessoa,name,email,cargo,codigo_unidade\n123,João Silva,joao@smc.local,Analista,"
        );

        // actingAs($user, 'web') funciona com auth.jwt em contexto de teste (ver LancamentoTest)
        $response = $this->actingAs($admin, 'web')
            ->post('/usuarios/csv-import', ['file' => $file]);

        $response->assertStatus(200);
        $response->assertJsonStructure(['import_id']);

        $this->assertDatabaseHas('csv_imports', [
            'filename' => 'usuarios.csv',
            'status'   => 'pending',
        ]);

        \Illuminate\Support\Facades\Queue::assertPushed(
            \App\Modules\Usuarios\Jobs\ProcessCsvJob::class
        );
    }

    public function test_nao_admin_nao_pode_importar_csv(): void
    {
        $user = User::factory()->create();
        $user->assignRole('funcionario');

        $file = \Illuminate\Http\UploadedFile::fake()->createWithContent(
            'usuarios.csv', "codigo_pessoa,name,email\n"
        );

        $response = $this->actingAs($user, 'web')
            ->post('/usuarios/csv-import', ['file' => $file]);

        $response->assertForbidden();
    }

    public function test_admin_pode_listar_historico_de_importacoes(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        CsvImport::create([
            'user_id'  => $admin->id,
            'filename' => 'arquivo.csv',
            'status'   => 'done',
            'file_path'=> 'csv_uploads/done.csv',
            'processed_rows' => 50,
        ]);

        $response = $this->actingAs($admin, 'web')
            ->get('/usuarios/csv-import');

        $response->assertStatus(200);
        $response->assertJsonStructure(['data', 'current_page', 'total']);
    }

    public function test_job_chama_api_python_e_marca_done(): void
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        \Illuminate\Support\Facades\Event::fake();
        \Illuminate\Support\Facades\Http::fake([
            'http://smc-python-api:8000/csv/process' => \Illuminate\Support\Facades\Http::response([
                'status'    => 'done',
                'import_id' => 1,
                'total'     => 100,
                'processed' => 97,
                'errors'    => 2,
                'skipped'   => 1,
            ], 200),
        ]);

        $user   = User::factory()->create();
        $import = CsvImport::create([
            'user_id'  => $user->id,
            'filename' => 'test.csv',
            'status'   => 'pending',
            'file_path'=> 'csv_uploads/test.csv',
        ]);

        \Illuminate\Support\Facades\Storage::disk('local')
            ->put('csv_uploads/test.csv', 'codigo_pessoa,name,email');

        \App\Modules\Usuarios\Jobs\ProcessCsvJob::dispatchSync($import->id);

        $import->refresh();
        $this->assertEquals('done', $import->status);
        $this->assertEquals(100, $import->total_rows);
        $this->assertEquals(97,  $import->processed_rows);
        $this->assertEquals(2,   $import->error_rows);

        \Illuminate\Support\Facades\Event::assertDispatched(
            \App\Modules\Usuarios\Events\CsvImportUpdated::class
        );

        // Arquivo removido após processamento
        \Illuminate\Support\Facades\Storage::disk('local')
            ->assertMissing('csv_uploads/test.csv');
    }

    public function test_job_marca_failed_quando_api_python_falha(): void
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        \Illuminate\Support\Facades\Event::fake();
        \Illuminate\Support\Facades\Http::fake([
            'http://smc-python-api:8000/csv/process' => \Illuminate\Support\Facades\Http::response(
                'Internal Server Error', 500
            ),
        ]);

        $user   = User::factory()->create();
        $import = CsvImport::create([
            'user_id'  => $user->id,
            'filename' => 'test.csv',
            'status'   => 'pending',
            'file_path'=> 'csv_uploads/test.csv',
        ]);

        \Illuminate\Support\Facades\Storage::disk('local')
            ->put('csv_uploads/test.csv', 'codigo_pessoa,name,email');

        \App\Modules\Usuarios\Jobs\ProcessCsvJob::dispatchSync($import->id);

        $import->refresh();
        $this->assertEquals('failed', $import->status);
        $this->assertNotNull($import->error_message);
    }
}
