<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class GestorUnidadesSeeder extends Seeder
{
    public function run(): void
    {
        $gestorCodPessoa = DB::table('users')->where('cod_pessoa', 'GES001')->value('cod_pessoa');
        $unidadeExists = DB::table('unidades_seo')->where('cod_unidade_seo', 71322)->exists();

        if ($gestorCodPessoa && $unidadeExists) {
            DB::table('gestor_unidades_seo')->insertOrIgnore([
                ['cod_pessoa_gestor' => $gestorCodPessoa, 'cod_unidade_seo' => 71322],
            ]);
        }
    }
}
