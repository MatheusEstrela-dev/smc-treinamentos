<?php

namespace App\Modules\Dashboard\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Dashboard\Services\DashboardService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

final class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $service) {}

    public function index(Request $request): InertiaResponse
    {
        // mes/ano vazios = "Todos"
        $mes         = $request->filled('mes') ? max(1, min(12, (int) $request->input('mes'))) : null;
        $ano         = $request->filled('ano') ? max(2020, min(Carbon::now()->year, (int) $request->input('ano'))) : null;
        $tipo            = $request->input('tipo') ?: null;
        $status          = $request->input('status') ?: null;
        $siglaLoc        = $request->input('sigla_loc') ?: null;
        $categoriaId     = $request->integer('categoria_id') ?: null;
        $subcatId        = $request->integer('subcategoria_id') ?: null;
        $estabelecimento = $request->input('estabelecimento') ?: null;
        $situacao        = $request->input('situacao') ?: null;

        try {
            $data   = $this->service->dados($mes, $ano, $tipo, $status, $siglaLoc, $categoriaId, $subcatId, $estabelecimento, $situacao);
            $opcoes = $this->service->opcoesFiltos();
        } catch (\Throwable $e) {
            Log::error('Dashboard error: ' . $e->getMessage());
            $data   = $this->dadosVazios();
            $opcoes = ['siglas' => [], 'descricoes' => [], 'categorias' => [], 'subcategorias' => [], 'estabelecimentos' => []];
        }

        $meses = [
            1 => 'Janeiro',  2 => 'Fevereiro', 3 => 'Março',
            4 => 'Abril',    5 => 'Maio',       6 => 'Junho',
            7 => 'Julho',    8 => 'Agosto',     9 => 'Setembro',
            10 => 'Outubro', 11 => 'Novembro',  12 => 'Dezembro',
        ];

        return Inertia::render('Dashboard/Index', array_merge($data, [
            'filtro' => [
                'mes'              => $mes,
                'ano'              => $ano,
                'tipo'             => $tipo,
                'status'           => $status,
                'siglaLoc'         => $siglaLoc,
                'categoriaId'      => $categoriaId,
                'subcategoriaId'   => $subcatId,
                'estabelecimento'  => $estabelecimento,
                'situacao'         => $situacao,
                'meses'            => $meses,
                'anos'             => array_values(range(2020, Carbon::now()->year)),
                'siglas'           => $opcoes['siglas'],
                'descricoes'       => $opcoes['descricoes'],
                'categorias'       => $opcoes['categorias'],
                'subcategorias'    => $opcoes['subcategorias'],
                'estabelecimentos' => $opcoes['estabelecimentos'],
            ],
        ]));
    }

    public function gestor(Request $request): InertiaResponse
    {
        $user         = $request->user();
        $mes          = $request->filled('mes') ? max(1, min(12, (int) $request->input('mes'))) : null;
        $ano          = $request->filled('ano') ? max(2020, min(Carbon::now()->year, (int) $request->input('ano'))) : null;
        $nome            = $request->input('nome') ?: null;
        $tipo            = $request->input('tipo') ?: null;
        $statusFiltro    = $request->input('status') ?: null;
        $descricaoSeo    = $request->input('descricao_seo') ?: null;
        $estabelecimento = $request->input('estabelecimento') ?: null;
        $situacao        = $request->input('situacao') ?: null;

        try {
            $data = $this->service->dadosGestor($user->cod_pessoa, $mes, $ano, $nome, $tipo, $statusFiltro, $descricaoSeo, $estabelecimento, $situacao);
        } catch (\Throwable $e) {
            Log::error('Gestor Dashboard error: ' . $e->getMessage());
            $data = $this->dadosGestorVazios();
        }

        $meses = [
            1 => 'Janeiro',  2 => 'Fevereiro', 3 => 'Março',
            4 => 'Abril',    5 => 'Maio',       6 => 'Junho',
            7 => 'Julho',    8 => 'Agosto',     9 => 'Setembro',
            10 => 'Outubro', 11 => 'Novembro',  12 => 'Dezembro',
        ];

        return Inertia::render('Dashboard/GestorIndex', array_merge($data, [
            'filtro' => [
                'mes'             => $mes,
                'ano'             => $ano,
                'nome'            => $nome,
                'tipo'            => $tipo,
                'status'          => $statusFiltro,
                'descricaoSeo'    => $descricaoSeo,
                'estabelecimento' => $estabelecimento,
                'situacao'        => $situacao,
                'meses'           => $meses,
                'anos'            => array_values(range(2020, Carbon::now()->year)),
            ],
        ]));
    }

    private function dadosVazios(): array
    {
        return [
            'kpis' => [
                'horasRegistradas'    => '0',
                'trendHoras'          => '+0%',
                'trendHorasDirecao'   => 'neutral',
                'sparkHoras'          => [0, 0],
                'treinamConcluidos'   => 0,
                'trendTreinam'        => '+0%',
                'trendTreinamDirecao' => 'neutral',
                'sparkTreinam'        => [0, 0],
                'funcionariosAtivos'  => 0,
                'sparkFuncionarios'   => [0, 0],
                'taxaConclusao'       => '0%',
                'sparkTaxa'           => [0, 0],
            ],
            'horasPorCategoria'  => [],
            'totalHorasCat'      => 0,
            'totalCategorias'    => 0,
            'usuariosPorUnidade' => [],
            'totalUsuarios'      => 0,
            'totalUnidades'      => 0,
            'categorias'         => [],
            'atividadeRecente'   => [],
            'gestoresPorUnidade'     => [],
            'totalGestores'          => 0,
            'totalUnidadesGe'        => 0,
            'evolucaoRegistros'      => [],
            'granularidadeRegistros' => 'mes',
            'evolucaoHoras'          => [],
            'granularidadeEvo'       => 'mes',
        ];
    }

    private function dadosGestorVazios(): array
    {
        return [
            'kpis'                => ['totalHoras' => '0', 'horasAutorizadas' => '0', 'totalFuncionarios' => 0, 'funcionariosComTreino' => 0, 'taxaConclusao' => '0%'],
            'funcionarios'        => [],
            'maxHorasFuncionario' => 1,
            'horasPorCategoria'   => [],
            'distribuicao'        => [],
            'atividadeRecente'    => [],
            'unidadesInfo'        => [],
            'evolucaoHoras'       => [],
            'granularidadeEvo'    => 'mes',
            'opcoesFiltro'        => ['nomes' => [], 'descricoes' => [], 'estabelecimentos' => []],
        ];
    }
}
