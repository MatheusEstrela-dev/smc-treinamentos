<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Uid\Uuid;

class LocalizacaoSeeder extends Seeder
{
    public function run(): void
    {
        $empresa = DB::table('empresas')->where('codigo_estabelecimento', '002')->first();
        $unidade = DB::table('unidades_seo')->where('codigo_unidade', '71322')->first();

        DB::table('localizacoes')->insert([
            ['id' => Uuid::v7()->toRfc4122(), 'localizavel_id' => $empresa->id, 'localizavel_type' => 'App\\Modules\\Organizacao\\Models\\Empresa', 'cod_localizacao' => 'PMG', 'created_at' => now(), 'updated_at' => now()],
            ['id' => Uuid::v7()->toRfc4122(), 'localizavel_id' => $unidade->id, 'localizavel_type' => 'App\\Modules\\Organizacao\\Models\\UnidadeSeo', 'cod_localizacao' => 'CSM', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
