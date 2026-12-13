<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Gera 150 lançamentos de exemplo, sorteados entre os usuários e subcategorias já cadastrados.
 * Usa só PHP e Laravel (sem Faker), para também rodar na imagem de produção, que é instalada
 * com composer --no-dev.
 */
class LancamentosSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('lancamentos')->delete(); // Limpa sujeiras

        $usuarios = DB::table('users')->select('id', 'cod_pessoa')->get()->all();
        $subcategoriasIds = DB::table('subcategorias')->pluck('id')->all();

        if (empty($usuarios) || empty($subcategoriasIds)) {
            $this->command->warn('Atenção: Você precisa ter Usuários e Subcategorias cadastrados!');
            return;
        }

        $tipos = ['CURSO', 'MENTORIA', 'TREINAMENTO'];
        $statusList = ['PENDENTE', 'AUTORIZADO', 'CANCELADO'];
        $cargas = [2, 4.5, 8, 12.5, 20, 40];
        $observacoes = [
            'Curso concluído com aproveitamento.',
            'Participação registrada pelo gestor da unidade.',
            'Treinamento realizado em formato remoto.',
            'Certificado enviado pelo próprio funcionário.',
            'Turma presencial no campus Coração Eucarístico.',
            'Carga horária conferida com a lista de presença.',
        ];

        $agora = now();
        $umAnoAtras = $agora->copy()->subYear()->getTimestamp();

        $lancamentos = [];

        for ($i = 0; $i < 150; $i++) {
            $usuario = Arr::random($usuarios);
            $status = Arr::random($statusList);
            $dataRealizacao = $agora->copy()->setTimestamp(random_int($umAnoAtras, $agora->getTimestamp()));

            $lancamentos[] = [
                'usuario_id'      => $usuario->id,
                'cod_pessoa'      => $usuario->cod_pessoa,
                'id_subcategoria' => Arr::random($subcategoriasIds),
                'carga_horaria'   => Arr::random($cargas),
                'tipo'            => Arr::random($tipos),
                'status'          => $status,
                'data_realizacao' => $dataRealizacao->format('Y-m-d H:i:s'),
                'url_certificado' => $status === 'AUTORIZADO'
                    ? 'https://certificados.example.com/' . bin2hex(random_bytes(6))
                    : null,
                'observacao'      => random_int(1, 10) <= 3 ? Arr::random($observacoes) : null,
                'created_at'      => $agora,
                'updated_at'      => $agora,
            ];
        }

        DB::table('lancamentos')->insert($lancamentos);

        $this->command->info('150 lançamentos de exemplo gerados.');
    }
}
