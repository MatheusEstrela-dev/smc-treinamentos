<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Uid\Uuid;

class UnidadeSeoSeeder extends Seeder
{
    public function run(): void
    {
        $empresaId = DB::table('empresas')->where('codigo_estabelecimento', '002')->value('id');

        DB::table('unidades_seo')->insert([
            ['id' => Uuid::v7()->toRfc4122(), 'empresa_id' => $empresaId, 'nome_unidade' => 'Diretoria CCN', 'codigo_unidade' => '71322', 'created_at' => now(), 'updated_at' => now()],
            ['id' => Uuid::v7()->toRfc4122(), 'empresa_id' => $empresaId, 'nome_unidade' => 'Laboratório Geral', 'codigo_unidade' => '20254', 'created_at' => now(), 'updated_at' => now()],
            ['id' => Uuid::v7()->toRfc4122(), 'empresa_id' => $empresaId, 'nome_unidade' => 'Setor Técnico', 'codigo_unidade' => '71343', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
