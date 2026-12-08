<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Uid\Uuid;

class PerfilSeeder extends Seeder
{
    public function run(): void
    {
        $perfis = [
            ['nome' => 'Admin',       'nivel_hierarquico' => 1],
            ['nome' => 'Gestor',      'nivel_hierarquico' => 2],
            ['nome' => 'Funcionario', 'nivel_hierarquico' => 3],
        ];
        $existentes = DB::table('perfis')->pluck('nome')->all();
        foreach ($perfis as $perfil) {
            if (in_array($perfil['nome'], $existentes, true)) continue;
            DB::table('perfis')->insert(array_merge($perfil, [
                'id'         => Uuid::v7()->toRfc4122(),
                'permissoes' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }
}
