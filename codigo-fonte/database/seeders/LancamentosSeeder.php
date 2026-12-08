<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class LancamentosSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('lancamentos')->delete(); // Limpa sujeiras

        $faker = Faker::create('pt_BR');

        $usuarios = DB::table('users')->select('id', 'cod_pessoa')->get()->toArray();
        $subcategoriasIds = DB::table('subcategorias')->pluck('id')->toArray();

        if (empty($usuarios) || empty($subcategoriasIds)) {
            $this->command->warn('Atenção: Você precisa ter Usuários e Subcategorias cadastrados!');
            return;
        }

        $tipos = ['CURSO', 'MENTORIA', 'TREINAMENTO'];
        $statusList = ['PENDENTE', 'AUTORIZADO', 'CANCELADO'];

        $lancamentos = [];

        for ($i = 0; $i < 150; $i++) {
            $dataRealizacao = $faker->dateTimeBetween('-1 year', 'now');
            $usuarioSorteado = $faker->randomElement($usuarios);
            $status = $faker->randomElement($statusList);

            $urlCertificado = $status === 'AUTORIZADO' ? $faker->url() : null;

            $lancamentos[] = [
                'usuario_id'      => $usuarioSorteado->id,
                'cod_pessoa'      => $usuarioSorteado->cod_pessoa,
                'id_subcategoria' => $faker->randomElement($subcategoriasIds),
                'carga_horaria'   => $faker->randomElement([2, 4.5, 8, 12.5, 20, 40]),
                'tipo'            => $faker->randomElement($tipos),
                'status'          => $status,
                'data_realizacao' => $dataRealizacao->format('Y-m-d H:i:s'),
                'url_certificado' => $urlCertificado,
                'observacao'      => $faker->optional(0.3)->sentence(),
                'created_at'      => now(),
                'updated_at'      => now(),
            ];
        }

        DB::table('lancamentos')->insert($lancamentos);

        $this->command->info('🚀 Migration nova aplicada e 150 Lançamentos gerados perfeitamente!');
    }
}