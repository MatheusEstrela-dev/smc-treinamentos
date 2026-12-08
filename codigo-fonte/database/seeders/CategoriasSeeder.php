<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategoriasSeeder extends Seeder
{
    public function run(): void
    {
        // Limpa as tabelas antes de inserir (respeita ordem por FK)
        DB::table('subcategorias')->delete();
        DB::table('categorias')->delete();

        $dados = [
            'Interpessoal e Comunicação' => [
                'Comunicação assertiva',
                'Negociação e persuasão',
                'Feedback e resolução de conflitos',
                'Trabalho em equipe e liderança',
                'Inteligência emocional e empatia',
                'Networking e relacionamento interpessoal',
            ],
            'Comportamental' => [
                'Ética profissional e responsabilidade social',
                'Diversidade e inclusão',
                'Postura e comportamento profissional',
                'Autoconsciência e autogerenciamento',
                'Motivação e engajamento',
                'Resiliência e adaptabilidade a mudanças',
            ],
            'Pessoal e Profissional' => [
                'Gestão do tempo e produtividade',
                'Proatividade e iniciativa',
                'Criatividade e resolução de problemas',
                'Adaptabilidade e resiliência',
                'Pensamento crítico e estratégico',
                'Aprendizagem contínua e autodesenvolvimento',
            ],
            'Tecnologia da Informação e Comunicação' => [
                'Desenvolvimento de software',
                'Programação e linguagens de programação',
                'Redes de computadores e segurança da informação',
                'Big data e análise de dados',
                'Cloud computing e DevOps',
                'Ferramentas de produtividade e colaboração',
            ],
            'Gestão e Negócios' => [
                'Administração de empresas',
                'Finanças e contabilidade',
                'Marketing e vendas',
                'Recursos humanos',
                'Operações e logística',
                'Projetos e gestão de tempo',
            ],
            'Engenharia e Produção' => [
                'Design de produtos e processos',
                'Manufatura e produção',
                'Qualidade e controle de qualidade',
                'Manutenção e reparo',
                'Gestão da cadeia de suprimentos',
                'Engenharia de software',
            ],
            'Liderança e Gestão' => [
                'Liderança autêntica e coaching',
                'Gestão de equipes e projetos',
                'Motivação e engajamento de colaboradores',
                'Delegação e desenvolvimento de pessoas',
                'Cultura organizacional e comunicação interna',
            ],
            'Saúde e Segurança' => [
                'Primeiros socorros e medicina do trabalho',
                'Segurança no trabalho e prevenção de acidentes',
                'Ergonomia e saúde ocupacional',
                'Legislação trabalhista e saúde pública',
                'Qualidade de vida no trabalho',
                'Bem-estar e saúde mental',
            ],
            'Vendas e Negociação' => [
                'Técnicas de vendas e prospecção de clientes',
                'Negociação eficaz e persuasão',
                'Atendimento ao cliente e fidelização',
                'Gestão de relacionamento com o cliente (CRM)',
                'Marketing digital e vendas online',
            ],
        ];

        foreach ($dados as $nomeCategoria => $subcategorias) {
            $categoriaId = DB::table('categorias')->insertGetId([
                'nome_categoria' => $nomeCategoria,
                'created_at'     => now(),
                'updated_at'     => now(),
            ]);

            foreach ($subcategorias as $nomeSub) {
                DB::table('subcategorias')->insert([
                    'nome_subcategoria' => $nomeSub,
                    'id_categoria'      => $categoriaId,
                    'created_at'        => now(),
                    'updated_at'        => now(),
                ]);
            }
        }
    }
}
