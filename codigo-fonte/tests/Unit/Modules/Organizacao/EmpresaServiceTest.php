<?php

namespace Tests\Unit\Modules\Organizacao;

use App\Modules\Organizacao\DTOs\EmpresaDTO;
use App\Modules\Organizacao\Models\Empresa;
use App\Modules\Organizacao\Services\EmpresaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmpresaServiceTest extends TestCase
{
    use RefreshDatabase;

    private EmpresaService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new EmpresaService();
    }

    public function test_criar_empresa(): void
    {
        $dto = new EmpresaDTO(
            codigoEstabelecimento: 'E001',
            nomeEstabelecimento: 'Empresa Teste',
            configsPolimorficas: null,
        );

        $empresa = $this->service->criar($dto);

        $this->assertInstanceOf(Empresa::class, $empresa);
        $this->assertDatabaseHas('empresas', ['codigo_estabelecimento' => 'E001']);
    }

    public function test_listar_retorna_colecao(): void
    {
        Empresa::create(['codigo_estabelecimento' => 'E001', 'nome_estabelecimento' => 'Teste']);

        $lista = $this->service->listar();

        $this->assertCount(1, $lista);
    }

    public function test_remover_faz_soft_delete(): void
    {
        $empresa = Empresa::create(['codigo_estabelecimento' => 'E001', 'nome_estabelecimento' => 'Teste']);

        $this->service->remover($empresa->id);

        $this->assertSoftDeleted('empresas', ['id' => $empresa->id]);
    }
}
