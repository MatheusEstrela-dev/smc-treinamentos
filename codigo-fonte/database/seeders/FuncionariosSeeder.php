<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class FuncionariosSeeder extends Seeder
{
    public function run(): void
    {
        $csvPath = base_path(env('FUNCIONARIOS_CSV', 'funcionarios_exemplo.csv'));

        if (! file_exists($csvPath)) {
            $this->command->error("CSV não encontrado: $csvPath");
            return;
        }

        // senha inicial dos funcionários: SEED_DEFAULT_PASSWORD, ou uma aleatória (eles usam "esqueci a senha")
        $senhaPadrao = Hash::make(env('SEED_DEFAULT_PASSWORD') ?: Str::password(16));

        $handle = fopen($csvPath, 'r');
        // Detecta e descarta BOM UTF-8 se presente
        $bom = fread($handle, 3);
        if ($bom !== "\xEF\xBB\xBF") {
            rewind($handle);
        }

        // Cabeçalho
        $header = fgetcsv($handle, 0, ';');

        $estabelecimentos = [];
        $localizacoes     = [];
        $unidades         = [];
        $cargos           = [];
        $usuarios         = [];

        while (($row = fgetcsv($handle, 0, ';')) !== false) {
            if (count($row) < 9) continue;

            $codEstab      = trim(mb_convert_encoding($row[0], 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252'));
            $nomeEstab     = trim(mb_convert_encoding($row[1], 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252'));
            $nome          = trim(mb_convert_encoding($row[2], 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252'));
            $situacao      = trim(mb_convert_encoding($row[3], 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252'));
            $codUnidade    = (int) trim($row[4]);
            $descUnidade   = trim(mb_convert_encoding($row[5], 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252'));
            $siglaLoc      = trim(mb_convert_encoding($row[6], 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252'));
            $codPessoa     = trim($row[7]);
            $cargo         = trim(mb_convert_encoding($row[8], 'UTF-8', 'UTF-8,ISO-8859-1,Windows-1252'));

            if (empty($codPessoa) || empty($codEstab)) continue;

            $estabelecimentos[$codEstab] = $nomeEstab;

            if (! isset($localizacoes[$siglaLoc])) {
                $localizacoes[$siglaLoc] = $codEstab;
            }

            if (! isset($unidades[$codUnidade])) {
                $unidades[$codUnidade] = [
                    'descricao_seo'    => $descUnidade,
                    'sigla_localizacao' => $siglaLoc,
                ];
            }

            if (! in_array($cargo, $cargos, true)) {
                $cargos[] = $cargo;
            }

            $usuarios[$codPessoa] = [
                'cod_pessoa' => $codPessoa,
                'name'       => mb_convert_case($nome, MB_CASE_TITLE, 'UTF-8'),
                'email'      => $codPessoa . '@' . env('SEED_EMAIL_DOMAIN', 'smc.local'),
                'perfil'     => 'colaborador',
                'password'   => $senhaPadrao,
                'situacao'   => $situacao ?: 'NORMAL',
                'cod_unidade_seo' => $codUnidade,
                'id_cargo'   => null, // preenchido depois
                'cargo'      => $cargo,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        fclose($handle);

        // 1. Estabelecimentos
        $this->command->info('Inserindo estabelecimentos...');
        foreach ($estabelecimentos as $cod => $nome) {
            DB::table('estabelecimentos')->upsert(
                [['cod_estabelecimento' => $cod, 'nome_estabelecimento' => $nome, 'created_at' => now(), 'updated_at' => now()]],
                ['cod_estabelecimento'],
                ['nome_estabelecimento', 'updated_at']
            );
        }

        // 2. Localizacoes
        $this->command->info('Inserindo localizações...');
        foreach ($localizacoes as $sigla => $codEstab) {
            DB::table('localizacoes')->upsert(
                [['sigla_localizacao' => $sigla, 'cod_estabelecimento' => $codEstab, 'created_at' => now(), 'updated_at' => now()]],
                ['sigla_localizacao'],
                ['cod_estabelecimento', 'updated_at']
            );
        }

        // 3. Unidades SEO
        $this->command->info('Inserindo unidades SEO...');
        foreach ($unidades as $cod => $dados) {
            DB::table('unidades_seo')->upsert(
                [['cod_unidade_seo' => $cod, 'descricao_seo' => $dados['descricao_seo'], 'sigla_localizacao' => $dados['sigla_localizacao'], 'created_at' => now(), 'updated_at' => now()]],
                ['cod_unidade_seo'],
                ['descricao_seo', 'sigla_localizacao', 'updated_at']
            );
        }

        // 4. Cargos — sem unique constraint em nome_cargo, inserir apenas os novos
        $this->command->info('Inserindo cargos...');
        $cargosExistentes = DB::table('cargos')->pluck('nome_cargo')->all();
        $novoCargos = array_map(
            fn ($n) => ['nome_cargo' => $n, 'created_at' => now(), 'updated_at' => now()],
            array_values(array_diff($cargos, $cargosExistentes))
        );
        if (! empty($novoCargos)) {
            foreach (array_chunk($novoCargos, 200) as $chunk) {
                DB::table('cargos')->insert($chunk);
            }
        }

        // Mapa nome_cargo → id
        $cargoMap = DB::table('cargos')->pluck('id', 'nome_cargo')->all();

        // 5. Usuários em lotes
        $this->command->info('Inserindo ' . count($usuarios) . ' usuários...');
        $lote = [];
        foreach ($usuarios as $cod => $dados) {
            $dados['id_cargo'] = $cargoMap[$dados['cargo']] ?? null;
            unset($dados['cargo']); // coluna extra não existe ainda
            $lote[] = $dados;

            if (count($lote) >= 500) {
                DB::table('users')->upsert($lote, ['cod_pessoa'], ['name', 'email', 'situacao', 'cod_unidade_seo', 'id_cargo', 'updated_at']);
                $lote = [];
            }
        }
        if (! empty($lote)) {
            DB::table('users')->upsert($lote, ['cod_pessoa'], ['name', 'email', 'situacao', 'cod_unidade_seo', 'id_cargo', 'updated_at']);
        }

        $this->command->info('FuncionariosSeeder concluído com sucesso!');
    }
}
