<?php

namespace Tests\Unit\Modules\Organizacao;

use App\Modules\Organizacao\Models\Empresa;
use App\Modules\Organizacao\Models\UnidadeSeo;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

class EmpresaModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_empresa_usa_uuid_v7_como_pk(): void
    {
        $empresa = Empresa::create([
            'codigo_estabelecimento' => 'TEST001',
            'nome_estabelecimento' => 'Empresa Teste',
        ]);

        $this->assertMatchesRegularExpression(
            '/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i',
            $empresa->id
        );
    }

    public function test_empresa_tem_relacionamento_com_unidades_seo(): void
    {
        $empresa = Empresa::create(['codigo_estabelecimento' => 'E001', 'nome_estabelecimento' => 'Teste']);
        $this->assertInstanceOf(\Illuminate\Database\Eloquent\Relations\HasMany::class, $empresa->unidadesSeo());
    }

    public function test_unidade_seo_usa_uuid_v7(): void
    {
        $empresa = Empresa::create(['codigo_estabelecimento' => 'E002', 'nome_estabelecimento' => 'Teste2']);
        $unidade = UnidadeSeo::create([
            'empresa_id' => $empresa->id,
            'nome_unidade' => 'Unidade Teste',
            'codigo_unidade' => 'U001',
        ]);

        $this->assertMatchesRegularExpression(
            '/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i',
            $unidade->id
        );
    }

    public function test_unidade_seo_pertence_a_empresa(): void
    {
        $empresa = Empresa::create(['codigo_estabelecimento' => 'E003', 'nome_estabelecimento' => 'Teste3']);
        $unidade = UnidadeSeo::create([
            'empresa_id' => $empresa->id,
            'nome_unidade' => 'Unidade Teste',
            'codigo_unidade' => 'U002',
        ]);

        $this->assertInstanceOf(Empresa::class, $unidade->empresa);
        $this->assertEquals($empresa->id, $unidade->empresa->id);
    }
}
