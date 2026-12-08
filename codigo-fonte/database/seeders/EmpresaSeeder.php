<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Uid\Uuid;

class EmpresaSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('estabelecimentos')->insert([
            ['cod_estabelecimento' => '002', 'nome_estabelecimento' => 'PUC Minas', 'created_at' => now(), 'updated_at' => now()],
            ['cod_estabelecimento' => '005', 'nome_estabelecimento' => 'SMC Sede', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
