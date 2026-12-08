<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ImportFuncionarioSeeder extends Seeder
{
    public function run(): void
    {
        // Caminho do arquivo na raiz do projeto
        $filePath = base_path(env('FUNCIONARIOS_CSV', 'funcionarios_exemplo.csv'));

        if (!file_exists($filePath)) {
            $this->command->error("Arquivo não encontrado em: $filePath");
            return;
        }

        // senha inicial dos funcionários: SEED_DEFAULT_PASSWORD, ou uma aleatória (eles usam "esqueci a senha")
        $senhaPadrao = Hash::make(env('SEED_DEFAULT_PASSWORD') ?: Str::password(16));

        $file = fopen($filePath, 'r');
        
        // Pula a primeira linha (cabeçalho)
        fgetcsv($file, 0, ';');

        $this->command->info('Iniciando importação... Aguarde.');

        $count = 0;

        while (($row = fgetcsv($file, 0, ';')) !== FALSE) {
            // CORREÇÃO DE ACENTUAÇÃO: Converte de Windows-1252 (Excel) para UTF-8 (Postgres)
            $row = array_map(function($item) {
                return mb_convert_encoding($item, 'UTF-8', 'Windows-1252');
            }, $row);

            // Mapeamento das colunas da sua planilha
            $cod_estab      = str_pad($row[0], 3, '0', STR_PAD_LEFT);
            $nome_estab     = $row[1];
            $nome_pessoa    = $row[2];
            $situacao       = $row[3];
            $cod_seo        = (int)$row[4];
            $desc_seo       = $row[5];
            $sigla_loc      = $row[6];
            $cod_pessoa     = $row[7];
            $nome_cargo     = $row[8];

            // 1. Garante o Estabelecimento (PUC, SMC, etc)
            DB::table('estabelecimentos')->updateOrInsert(
                ['cod_estabelecimento' => $cod_estab],
                ['nome_estabelecimento' => $nome_estab]
            );

            // 2. Garante a Localização (PMG, CSM, etc)
            DB::table('localizacoes')->updateOrInsert(
                ['sigla_localizacao' => $sigla_loc],
                ['cod_estabelecimento' => $cod_estab]
            );

            // 3. Garante a Unidade SEO (Setores)
            DB::table('unidades_seo')->updateOrInsert(
                ['cod_unidade_seo' => $cod_seo],
                [
                    'descricao_seo' => $desc_seo,
                    'sigla_localizacao' => $sigla_loc
                ]
            );

            // 4. Garante o Cargo e recupera o ID
            DB::table('cargos')->updateOrInsert(
                ['nome_cargo' => $nome_cargo],
                ['updated_at' => now()]
            );
            $cargoId = DB::table('cargos')->where('nome_cargo', $nome_cargo)->value('id');

            // 5. Insere ou Atualiza o Funcionário como Usuário
            DB::table('users')->updateOrInsert(
                ['cod_pessoa' => $cod_pessoa],
                [
                    'name'            => $nome_pessoa,
                    'email'           => $cod_pessoa . '@' . env('SEED_EMAIL_DOMAIN', 'smc.local'),
                    'password'        => $senhaPadrao,
                    'perfil'          => 'colaborador',
                    'situacao'        => $situacao,
                    'cod_unidade_seo' => $cod_seo,
                    'id_cargo'        => $cargoId,
                    'created_at'      => now(),
                    'updated_at'      => now(),
                ]
            );

            $count++;
        }

        fclose($file);
        $this->command->info("Sucesso! $count registros processados.");
    }
}