<?php

namespace App\Modules\Dashboard\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function dados(
        ?int    $mes             = null,
        ?int    $ano             = null,
        ?string $tipo            = null,
        ?string $status          = null,
        ?string $siglaLoc        = null,
        ?int    $categoriaId     = null,
        ?int    $subcatId        = null,
        ?string $estabelecimento = null,
        ?string $situacao        = null,
    ): array {
        // ── Janela de período (null = sem restrição) ─────────────────────────
        if ($mes && $ano) {
            $inicioPeriodo  = Carbon::create($ano, $mes, 1)->startOfMonth();
            $fimPeriodo     = Carbon::create($ano, $mes, 1)->endOfMonth()->min(Carbon::now());
            $inicioAnterior = $inicioPeriodo->copy()->subMonth()->startOfMonth();
            $fimAnterior    = $inicioPeriodo->copy()->subMonth()->endOfMonth();
        } elseif ($ano) {
            $inicioPeriodo  = Carbon::create($ano, 1, 1)->startOfYear();
            $fimPeriodo     = Carbon::create($ano, 12, 31)->endOfYear()->min(Carbon::now());
            $inicioAnterior = Carbon::create($ano - 1, 1, 1)->startOfYear();
            $fimAnterior    = Carbon::create($ano - 1, 12, 31)->endOfYear();
        } else {
            $inicioPeriodo  = null;
            $fimPeriodo     = Carbon::now();
            $inicioAnterior = null;
            $fimAnterior    = null;
        }

        // ── filtro base reutilizável ─────────────────────────────────────────
        $base = function ($q) use ($tipo, $status, $siglaLoc, $subcatId, $categoriaId, $estabelecimento, $situacao) {
            $q->when($tipo,     fn($q) => $q->where('lancamentos.tipo', $tipo))
              ->when($status,   fn($q) => $q->where('lancamentos.status', $status))
              ->when($subcatId, fn($q) => $q->where('lancamentos.id_subcategoria', $subcatId))
              ->when($categoriaId || $siglaLoc, function ($q) use ($categoriaId, $siglaLoc) {
                  $q->join('subcategorias as _sc', '_sc.id', '=', 'lancamentos.id_subcategoria')
                    ->when($categoriaId, fn($q) => $q->where('_sc.id_categoria', $categoriaId))
                    ->when($siglaLoc, function ($q) use ($siglaLoc) {
                        $q->join('users as _u', '_u.id', '=', 'lancamentos.usuario_id')
                          ->join('unidades_seo as _us', '_us.cod_unidade_seo', '=', '_u.cod_unidade_seo')
                          ->where('_us.sigla_localizacao', $siglaLoc);
                    });
              })
              ->when($estabelecimento, function ($q) use ($estabelecimento) {
                  $q->join('users as _uest', '_uest.id', '=', 'lancamentos.usuario_id')
                    ->join('unidades_seo as _usest', '_usest.cod_unidade_seo', '=', '_uest.cod_unidade_seo')
                    ->join('localizacoes as _loc', '_loc.sigla_localizacao', '=', '_usest.sigla_localizacao')
                    ->join('estabelecimentos as _est', '_est.cod_estabelecimento', '=', '_loc.cod_estabelecimento')
                    ->where('_est.nome_estabelecimento', $estabelecimento);
              })
              ->when($situacao, function ($q) use ($situacao) {
                  $q->join('users as _usit', '_usit.id', '=', 'lancamentos.usuario_id')
                    ->where('_usit.situacao', $situacao);
              });
        };

        // ── 1. KPIs ──────────────────────────────────────────────────────────
        $totalHoras = (float) DB::table('lancamentos')
            ->when($inicioPeriodo, fn($q) => $q->whereBetween('lancamentos.data_realizacao', [$inicioPeriodo, $fimPeriodo]))
            ->tap($base)->sum('lancamentos.carga_horaria');

        $horasPeriodo  = $inicioPeriodo ? $this->somarHoras($inicioPeriodo, $fimPeriodo, $tipo, $status) : $totalHoras;
        $horasAnterior = $inicioAnterior ? $this->somarHoras($inicioAnterior, $fimAnterior, $tipo, $status) : 0;

        $trendHoras = $horasAnterior > 0
            ? round((($horasPeriodo - $horasAnterior) / $horasAnterior) * 100, 1)
            : 0;

        $treinamConcluidos = (int) DB::table('lancamentos')
            ->where('lancamentos.status', 'AUTORIZADO')
            ->when($inicioPeriodo, fn($q) => $q->whereBetween('lancamentos.data_realizacao', [$inicioPeriodo, $fimPeriodo]))
            ->tap($base)
            ->sum('lancamentos.carga_horaria');

        $treinamPeriodo  = $inicioPeriodo
            ? (float) DB::table('lancamentos')
                ->where('lancamentos.status', 'AUTORIZADO')
                ->whereBetween('lancamentos.data_realizacao', [$inicioPeriodo, $fimPeriodo])
                ->tap($base)->sum('lancamentos.carga_horaria')
            : (float) $treinamConcluidos;

        $treinamAnterior = $inicioAnterior
            ? (float) DB::table('lancamentos')
                ->where('lancamentos.status', 'AUTORIZADO')
                ->whereBetween('lancamentos.data_realizacao', [$inicioAnterior, $fimAnterior])
                ->tap($base)->sum('lancamentos.carga_horaria')
            : 0;

        $trendTreinam = $treinamAnterior > 0
            ? round((($treinamPeriodo - $treinamAnterior) / $treinamAnterior) * 100, 1)
            : 0;

        $funcionariosAtivos = DB::table('users')
            ->when($situacao, fn($q) => $q->where('situacao', $situacao))
            ->count('cod_pessoa');

        $taxaConclusao = $totalHoras > 0
            ? round(($treinamConcluidos / $totalHoras) * 100)
            : 0;

        // ── 2. Sparklines (últimos 7 dias a partir do fim do período ou de hoje) ─
        $inicioSparkline = $fimPeriodo->copy()->subDays(6)->startOfDay();

        $dadosSpark = DB::table('lancamentos')
            ->select(
                DB::raw('DATE(lancamentos.data_realizacao) as data'),
                DB::raw('COALESCE(SUM(lancamentos.carga_horaria), 0) as horas'),
                DB::raw("SUM(CASE WHEN lancamentos.status = 'AUTORIZADO' THEN 1 ELSE 0 END) as concluidos"),
                DB::raw('COUNT(*) as total')
            )
            ->where('lancamentos.data_realizacao', '>=', $inicioSparkline)
            ->tap($base)
            ->groupBy(DB::raw('DATE(lancamentos.data_realizacao)'))
            ->get()
            ->keyBy('data');

        $sparkHoras = $sparkTrein = $sparkFunc = $sparkTaxa = [];
        for ($i = 6; $i >= 0; $i--) {
            $diaStr       = $fimPeriodo->copy()->subDays($i)->format('Y-m-d');
            $row          = $dadosSpark->get($diaStr);
            $sparkHoras[] = $row ? (float) $row->horas : 0;
            $sparkTrein[] = $row ? (int) $row->concluidos : 0;
            $sparkFunc[]  = $funcionariosAtivos;
            $totalDia     = $row ? (int) $row->total : 0;
            $sparkTaxa[]  = $totalDia > 0 ? round(((int) $row->concluidos / $totalDia) * 100) : 0;
        }

        // ── 3. Horas por Categoria ───────────────────────────────────────────
        $horasPorCategoria = DB::table('lancamentos')
            ->join('subcategorias as sc', 'sc.id', '=', 'lancamentos.id_subcategoria')
            ->join('categorias as cat', 'cat.id', '=', 'sc.id_categoria')
            ->select('cat.nome_categoria as nome', DB::raw('ROUND(SUM(lancamentos.carga_horaria)::numeric, 1) as horas'))
            ->when($inicioPeriodo, fn($q) => $q->whereBetween('lancamentos.data_realizacao', [$inicioPeriodo, $fimPeriodo]))
            ->when($tipo,   fn($q) => $q->where('lancamentos.tipo', $tipo))
            ->when($status, fn($q) => $q->where('lancamentos.status', $status))
            ->when($subcatId,    fn($q) => $q->where('lancamentos.id_subcategoria', $subcatId))
            ->when($categoriaId, fn($q) => $q->where('sc.id_categoria', $categoriaId))
            ->when($siglaLoc, function ($q) use ($siglaLoc) {
                $q->join('users as _uh', '_uh.id', '=', 'lancamentos.usuario_id')
                  ->join('unidades_seo as _ush', '_ush.cod_unidade_seo', '=', '_uh.cod_unidade_seo')
                  ->where('_ush.sigla_localizacao', $siglaLoc);
            })
            ->when($estabelecimento, function ($q) use ($estabelecimento) {
                $q->join('users as _uh2', '_uh2.id', '=', 'lancamentos.usuario_id')
                  ->join('unidades_seo as _ush2', '_ush2.cod_unidade_seo', '=', '_uh2.cod_unidade_seo')
                  ->join('localizacoes as _loc2', '_loc2.sigla_localizacao', '=', '_ush2.sigla_localizacao')
                  ->join('estabelecimentos as _est2', '_est2.cod_estabelecimento', '=', '_loc2.cod_estabelecimento')
                  ->where('_est2.nome_estabelecimento', $estabelecimento);
            })
            ->when($situacao, function ($q) use ($situacao) {
                $q->join('users as _uhsit', '_uhsit.id', '=', 'lancamentos.usuario_id')
                  ->where('_uhsit.situacao', $situacao);
            })
            ->groupBy('cat.id', 'cat.nome_categoria')
            ->orderByDesc('horas')
            ->get()
            ->map(fn($r) => ['nome' => $r->nome, 'horas' => (float) $r->horas])
            ->values()
            ->all();

        $totalHorasCat  = array_sum(array_column($horasPorCategoria, 'horas'));
        $totalCategorias = count($horasPorCategoria);

        // ── 4. Usuários por Unidade SEO ──────────────────────────────────────
        $usuariosPorUnidade = DB::table('users')
            ->join('unidades_seo as us', 'us.cod_unidade_seo', '=', 'users.cod_unidade_seo')
            ->select('us.sigla_localizacao as sigla', DB::raw('COUNT(users.id) as total'))
            ->when($siglaLoc, fn($q) => $q->where('us.sigla_localizacao', $siglaLoc))
            ->when($estabelecimento, function ($q) use ($estabelecimento) {
                $q->join('localizacoes as _locu', '_locu.sigla_localizacao', '=', 'us.sigla_localizacao')
                  ->join('estabelecimentos as _estu', '_estu.cod_estabelecimento', '=', '_locu.cod_estabelecimento')
                  ->where('_estu.nome_estabelecimento', $estabelecimento);
            })
            ->when($situacao, fn($q) => $q->where('users.situacao', $situacao))
            ->groupBy('us.sigla_localizacao')
            ->orderByDesc('total')
            ->get()
            ->map(fn($r) => ['sigla' => $r->sigla, 'total' => (int) $r->total])
            ->values()
            ->all();

        $totalUnidades  = count($usuariosPorUnidade);
        $totalUsuarios  = array_sum(array_column($usuariosPorUnidade, 'total'));

        // ── 5. Distribuição por Status (donut) — sem filtro de período ──────────
        // Não filtramos por período nem por status (agrupamos por ele).
        // Aplicamos apenas tipo, subcatId, categoriaId e siglaLoc.
        $catQuery = DB::table('lancamentos')
            ->when($tipo,     fn($q) => $q->where('lancamentos.tipo', $tipo))
            ->when($subcatId, fn($q) => $q->where('lancamentos.id_subcategoria', $subcatId))
            ->when($categoriaId, function ($q) use ($categoriaId) {
                $q->join('subcategorias as _scd', '_scd.id', '=', 'lancamentos.id_subcategoria')
                  ->where('_scd.id_categoria', $categoriaId);
            })
            ->when($siglaLoc, function ($q) use ($siglaLoc) {
                $q->join('users as _ud', '_ud.id', '=', 'lancamentos.usuario_id')
                  ->join('unidades_seo as _usd', '_usd.cod_unidade_seo', '=', '_ud.cod_unidade_seo')
                  ->where('_usd.sigla_localizacao', $siglaLoc);
            })
            ->when($estabelecimento, function ($q) use ($estabelecimento) {
                $q->join('users as _udest', '_udest.id', '=', 'lancamentos.usuario_id')
                  ->join('unidades_seo as _usdest', '_usdest.cod_unidade_seo', '=', '_udest.cod_unidade_seo')
                  ->join('localizacoes as _locd', '_locd.sigla_localizacao', '=', '_usdest.sigla_localizacao')
                  ->join('estabelecimentos as _estd', '_estd.cod_estabelecimento', '=', '_locd.cod_estabelecimento')
                  ->where('_estd.nome_estabelecimento', $estabelecimento);
            })
            ->when($situacao, function ($q) use ($situacao) {
                $q->join('users as _udsit', '_udsit.id', '=', 'lancamentos.usuario_id')
                  ->where('_udsit.situacao', $situacao);
            });

        $totalGeral = (clone $catQuery)->count() ?: 1;

        $categorias = (clone $catQuery)
            ->select('lancamentos.status as label', DB::raw('COUNT(*) as total'))
            ->groupBy('lancamentos.status')
            ->orderByDesc('total')
            ->get()
            ->map(fn($r) => [
                'label' => match ($r->label) {
                    'AUTORIZADO' => 'Autorizado',
                    'PENDENTE'   => 'Pendente',
                    'CANCELADO'  => 'Cancelado',
                    default      => ucfirst(strtolower($r->label ?? 'Outros')),
                },
                'value' => round(($r->total / $totalGeral) * 100),
            ])
            ->values();

        // ── 6. Atividade Recente (com joins) ─────────────────────────────────
        $statusMap = [
            'AUTORIZADO' => 'Concluído',
            'PENDENTE'   => 'Em andamento',
            'CANCELADO'  => 'Cancelado',
        ];

        $atividadeRecente = DB::table('lancamentos')
            ->join('users as u', 'u.id', '=', 'lancamentos.usuario_id')
            ->join('subcategorias as sc', 'sc.id', '=', 'lancamentos.id_subcategoria')
            ->select(
                'u.name as nome',
                'sc.nome_subcategoria as treinamento',
                'lancamentos.tipo',
                'lancamentos.status',
                'lancamentos.data_realizacao as created_at'
            )
            ->when($inicioPeriodo, fn($q) => $q->whereBetween('lancamentos.data_realizacao', [$inicioPeriodo, $fimPeriodo]))
            ->when($tipo,   fn($q) => $q->where('lancamentos.tipo', $tipo))
            ->when($status, fn($q) => $q->where('lancamentos.status', $status))
            ->when($subcatId,    fn($q) => $q->where('lancamentos.id_subcategoria', $subcatId))
            ->when($categoriaId, fn($q) => $q->where('sc.id_categoria', $categoriaId))
            ->when($siglaLoc, function ($q) use ($siglaLoc) {
                $q->join('unidades_seo as _us2', '_us2.cod_unidade_seo', '=', 'u.cod_unidade_seo')
                  ->where('_us2.sigla_localizacao', $siglaLoc);
            })
            ->when($estabelecimento, function ($q) use ($estabelecimento) {
                $q->join('unidades_seo as _us3', '_us3.cod_unidade_seo', '=', 'u.cod_unidade_seo')
                  ->join('localizacoes as _loc3', '_loc3.sigla_localizacao', '=', '_us3.sigla_localizacao')
                  ->join('estabelecimentos as _est3', '_est3.cod_estabelecimento', '=', '_loc3.cod_estabelecimento')
                  ->where('_est3.nome_estabelecimento', $estabelecimento);
            })
            ->when($situacao, fn($q) => $q->where('u.situacao', $situacao))
            ->orderByDesc('lancamentos.data_realizacao')
            ->limit(10)
            ->get()
            ->map(function ($r) use ($statusMap) {
                $data          = Carbon::parse($r->created_at);
                $dataFormatada = $data->isToday()
                    ? 'Hoje'
                    : ($data->isYesterday() ? 'Ontem' : $data->locale('pt_BR')->translatedFormat('d M'));

                return [
                    'nome'        => $r->nome ?? '—',
                    'treinamento' => $r->treinamento ?? '—',
                    'tipo'        => $r->tipo ?? '—',
                    'status'      => $statusMap[$r->status] ?? ($r->status ?? '—'),
                    'data'        => $dataFormatada,
                ];
            });

        // ── 7. Gestores por Unidade SEO — agrupado por sigla ─────────────────
        $gestoresPorUnidade = DB::table('gestor_unidades_seo as gu')
            ->join('unidades_seo as us', 'us.cod_unidade_seo', '=', 'gu.cod_unidade_seo')
            ->select(
                'us.sigla_localizacao as sigla',
                DB::raw('MIN(us.descricao_seo) as descricao'),
                DB::raw('COUNT(DISTINCT gu.cod_pessoa_gestor) as total_gestores')
            )
            ->when($siglaLoc, fn($q) => $q->where('us.sigla_localizacao', $siglaLoc))
            ->when($estabelecimento, function ($q) use ($estabelecimento) {
                $q->join('localizacoes as _locg', '_locg.sigla_localizacao', '=', 'us.sigla_localizacao')
                  ->join('estabelecimentos as _estg', '_estg.cod_estabelecimento', '=', '_locg.cod_estabelecimento')
                  ->where('_estg.nome_estabelecimento', $estabelecimento);
            })
            ->groupBy('us.sigla_localizacao')
            ->orderByDesc('total_gestores')
            ->limit(10)
            ->get()
            ->map(fn($r) => [
                'sigla'          => $r->sigla,
                'descricao'      => $r->descricao,
                'total_gestores' => (int) $r->total_gestores,
            ])
            ->values()
            ->all();

        $totalGestores   = array_sum(array_column($gestoresPorUnidade, 'total_gestores'));
        $totalUnidadesGe = count($gestoresPorUnidade);

        // ── 8. Evolução de registros de usuários (users.created_at) ──────────
        if ($mes && $ano) {
            // Granularidade dia — mês selecionado
            $evolucaoRegistros = DB::table('users')
                ->whereBetween('created_at', [$inicioPeriodo, $fimPeriodo])
                ->selectRaw("DATE(created_at) as periodo, COUNT(*) as total")
                ->groupByRaw("DATE(created_at)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo' => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('d M'),
                    'total'   => (int) $r->total,
                ])
                ->values()
                ->all();
            $granularidadeRegistros = 'dia';
        } elseif ($ano) {
            // Granularidade mês — ano selecionado
            $evolucaoRegistros = DB::table('users')
                ->whereBetween('created_at', [$inicioPeriodo, $fimPeriodo])
                ->selectRaw("DATE_TRUNC('month', created_at) as periodo, COUNT(*) as total")
                ->groupByRaw("DATE_TRUNC('month', created_at)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo' => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('M Y'),
                    'total'   => (int) $r->total,
                ])
                ->values()
                ->all();
            $granularidadeRegistros = 'mes';
        } else {
            // Últimos 12 meses — sem filtro de data
            $evolucaoRegistros = DB::table('users')
                ->where('created_at', '>=', Carbon::now()->subMonths(11)->startOfMonth())
                ->selectRaw("DATE_TRUNC('month', created_at) as periodo, COUNT(*) as total")
                ->groupByRaw("DATE_TRUNC('month', created_at)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo' => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('M Y'),
                    'total'   => (int) $r->total,
                ])
                ->values()
                ->all();
            $granularidadeRegistros = 'mes';
        }

        // ── 9. Evolução de horas (lancamentos) ──────────────────────────────────
        if ($mes && $ano) {
            $evolucaoHoras = DB::table('lancamentos')
                ->when($inicioPeriodo, fn($q) => $q->whereBetween('lancamentos.data_realizacao', [$inicioPeriodo, $fimPeriodo]))
                ->tap($base)
                ->selectRaw("DATE(lancamentos.data_realizacao) as periodo, ROUND(SUM(lancamentos.carga_horaria)::numeric,1) as total_horas")
                ->groupByRaw("DATE(lancamentos.data_realizacao)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo'    => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('d M'),
                    'totalHoras' => (float) $r->total_horas,
                ])
                ->values()->all();
            $granularidadeEvo = 'dia';
        } elseif ($ano) {
            $evolucaoHoras = DB::table('lancamentos')
                ->when($inicioPeriodo, fn($q) => $q->whereBetween('lancamentos.data_realizacao', [$inicioPeriodo, $fimPeriodo]))
                ->tap($base)
                ->selectRaw("DATE_TRUNC('month', lancamentos.data_realizacao) as periodo, ROUND(SUM(lancamentos.carga_horaria)::numeric,1) as total_horas")
                ->groupByRaw("DATE_TRUNC('month', lancamentos.data_realizacao)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo'    => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('M Y'),
                    'totalHoras' => (float) $r->total_horas,
                ])
                ->values()->all();
            $granularidadeEvo = 'mes';
        } else {
            $evolucaoHoras = DB::table('lancamentos')
                ->tap($base)
                ->where('lancamentos.data_realizacao', '>=', Carbon::now()->subMonths(11)->startOfMonth())
                ->selectRaw("DATE_TRUNC('month', lancamentos.data_realizacao) as periodo, ROUND(SUM(lancamentos.carga_horaria)::numeric,1) as total_horas")
                ->groupByRaw("DATE_TRUNC('month', lancamentos.data_realizacao)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo'    => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('M Y'),
                    'totalHoras' => (float) $r->total_horas,
                ])
                ->values()->all();
            $granularidadeEvo = 'mes';
        }

        return [
            'kpis' => [
                'horasRegistradas'    => number_format($totalHoras, 0, ',', '.'),
                'trendHoras'          => ($trendHoras >= 0 ? '+' : '') . $trendHoras . '%',
                'trendHorasDirecao'   => $trendHoras >= 0 ? 'up' : 'down',
                'sparkHoras'          => $sparkHoras ?: [0, 0],
                'treinamConcluidos'   => $treinamConcluidos,
                'trendTreinam'        => ($trendTreinam >= 0 ? '+' : '') . $trendTreinam . '%',
                'trendTreinamDirecao' => $trendTreinam >= 0 ? 'up' : 'down',
                'sparkTreinam'        => $sparkTrein ?: [0, 0],
                'funcionariosAtivos'  => $funcionariosAtivos,
                'sparkFuncionarios'   => $sparkFunc ?: [0, 0],
                'taxaConclusao'       => $taxaConclusao . '%',
                'sparkTaxa'           => $sparkTaxa ?: [0, 0],
            ],
            'horasPorCategoria'  => $horasPorCategoria,
            'totalHorasCat'      => $totalHorasCat,
            'totalCategorias'    => $totalCategorias,
            'usuariosPorUnidade' => $usuariosPorUnidade,
            'totalUsuarios'      => $totalUsuarios,
            'totalUnidades'      => $totalUnidades,
            'categorias'         => $categorias,
            'atividadeRecente'   => $atividadeRecente,
            'gestoresPorUnidade'     => $gestoresPorUnidade,
            'totalGestores'          => $totalGestores,
            'totalUnidadesGe'        => $totalUnidadesGe,
            'evolucaoRegistros'      => $evolucaoRegistros,
            'granularidadeRegistros' => $granularidadeRegistros,
            'evolucaoHoras'          => $evolucaoHoras,
            'granularidadeEvo'       => $granularidadeEvo,
        ];
    }

    private function somarHoras(Carbon $inicio, Carbon $fim, ?string $tipo = null, ?string $status = null): float
    {
        return (float) DB::table('lancamentos')
            ->whereBetween('data_realizacao', [$inicio, $fim])
            ->when($tipo,   fn($q) => $q->where('tipo', $tipo))
            ->when($status, fn($q) => $q->where('status', $status))
            ->sum('carga_horaria');
    }

    public function dadosGestor(
        string  $codPessoa,
        ?int    $mes             = null,
        ?int    $ano             = null,
        ?string $nome            = null,
        ?string $tipo            = null,
        ?string $status          = null,
        ?string $descricaoSeo    = null,
        ?string $estabelecimento = null,
        ?string $situacao        = null,
    ): array {
        // Unidades sob gestão + info de descrição + contagem de pessoas
        $unidadesInfo = DB::table('gestor_unidades_seo as gu')
            ->join('unidades_seo as us', 'us.cod_unidade_seo', '=', 'gu.cod_unidade_seo')
            ->leftJoin('users as ucount', 'ucount.cod_unidade_seo', '=', 'us.cod_unidade_seo')
            ->where('gu.cod_pessoa_gestor', $codPessoa)
            ->select(
                'us.cod_unidade_seo as cod',
                'us.sigla_localizacao as sigla',
                'us.descricao_seo as descricao',
                DB::raw('COUNT(DISTINCT ucount.id) as quantidade_pessoas')
            )
            ->groupBy('us.cod_unidade_seo', 'us.sigla_localizacao', 'us.descricao_seo')
            ->get()
            ->map(fn($r) => [
                'cod'               => $r->cod,
                'sigla'             => $r->sigla,
                'descricao'         => $r->descricao,
                'quantidadePessoas' => (int) $r->quantidade_pessoas,
            ])
            ->values()
            ->all();

        $cods = array_column($unidadesInfo, 'cod');

        // Restringe aos cods da unidade filtrada (se descrição_seo informada)
        if ($descricaoSeo) {
            $codsFiltrados = array_column(
                array_filter($unidadesInfo, fn($u) => $u['descricao'] === $descricaoSeo),
                'cod'
            );
            if (!empty($codsFiltrados)) {
                $cods = $codsFiltrados;
            }
        }

        // Restringe aos cods pertencentes ao estabelecimento filtrado
        if ($estabelecimento) {
            $codsFiltradosEst = DB::table('unidades_seo as us')
                ->join('localizacoes as loc', 'loc.sigla_localizacao', '=', 'us.sigla_localizacao')
                ->join('estabelecimentos as est', 'est.cod_estabelecimento', '=', 'loc.cod_estabelecimento')
                ->whereIn('us.cod_unidade_seo', $cods)
                ->where('est.nome_estabelecimento', $estabelecimento)
                ->pluck('us.cod_unidade_seo')
                ->all();
            if (!empty($codsFiltradosEst)) {
                $cods = $codsFiltradosEst;
            }
        }

        // Janela de período
        if ($mes && $ano) {
            $inicio = Carbon::create($ano, $mes, 1)->startOfMonth();
            $fim    = Carbon::create($ano, $mes, 1)->endOfMonth()->min(Carbon::now());
        } elseif ($ano) {
            $inicio = Carbon::create($ano, 1, 1)->startOfYear();
            $fim    = Carbon::create($ano, 12, 31)->endOfYear()->min(Carbon::now());
        } else {
            $inicio = null;
            $fim    = Carbon::now();
        }

        // ── Todos os funcionários da unidade — LEFT JOIN para incluir quem não tem lançamentos
        // Filtros de período, tipo e status entram na condição do JOIN para preservar o LEFT.
        $funcionarios = DB::table('users as u')
            ->join('unidades_seo as us', 'us.cod_unidade_seo', '=', 'u.cod_unidade_seo')
            ->leftJoin('lancamentos as l', function ($join) use ($inicio, $fim, $tipo, $status) {
                $join->on('l.usuario_id', '=', 'u.id');
                if ($inicio) {
                    $join->whereBetween('l.data_realizacao', [$inicio, $fim]);
                }
                if ($tipo) {
                    $join->where('l.tipo', $tipo);
                }
                if ($status) {
                    $join->where('l.status', $status);
                }
            })
            ->when($cods,     fn($q) => $q->whereIn('us.cod_unidade_seo', $cods))
            ->when($nome,     fn($q) => $q->where('u.name', $nome))
            ->when($situacao, fn($q) => $q->where('u.situacao', $situacao))
            ->select(
                'u.id',
                'u.name as nome',
                'u.cod_pessoa',
                'us.sigla_localizacao as sigla',
                DB::raw("COALESCE(ROUND(SUM(l.carga_horaria)::numeric,1), 0)                                                               as total_horas"),
                DB::raw("COALESCE(ROUND(SUM(CASE WHEN l.status='AUTORIZADO' THEN l.carga_horaria ELSE 0 END)::numeric,1), 0)                as horas_autorizadas"),
                DB::raw("COALESCE(ROUND(SUM(CASE WHEN l.status='PENDENTE'   THEN l.carga_horaria ELSE 0 END)::numeric,1), 0)                as horas_pendentes"),
                DB::raw('COUNT(l.id)                                                                                                        as total_lancamentos'),
                DB::raw('MAX(l.data_realizacao)                                                                                             as ultimo_lancamento')
            )
            ->groupBy('u.id', 'u.name', 'u.cod_pessoa', 'us.sigla_localizacao')
            ->orderByDesc('total_horas')
            ->get()
            ->map(function ($r) {
                $ultimo = $r->ultimo_lancamento
                    ? Carbon::parse($r->ultimo_lancamento)->locale('pt_BR')->translatedFormat('d M Y')
                    : null;
                return [
                    'nome'             => $r->nome,
                    'codPessoa'        => $r->cod_pessoa,
                    'sigla'            => $r->sigla,
                    'totalHoras'       => (float) $r->total_horas,
                    'horasAutorizadas' => (float) $r->horas_autorizadas,
                    'horasPendentes'   => (float) $r->horas_pendentes,
                    'totalLancamentos' => (int) $r->total_lancamentos,
                    'ultimoLancamento' => $ultimo,
                ];
            })
            ->values()
            ->all();

        $totalFuncionarios       = count($funcionarios);
        $funcionariosComTreino   = count(array_filter($funcionarios, fn($f) => $f['totalLancamentos'] > 0));
        $maxHorasFuncionario     = $totalFuncionarios > 0 ? (max(array_column($funcionarios, 'totalHoras')) ?: 1) : 1;
        $totalHoras              = array_sum(array_column($funcionarios, 'totalHoras'));
        $totalAutorizadas        = array_sum(array_column($funcionarios, 'horasAutorizadas'));
        $taxaConclusao           = $totalHoras > 0 ? round(($totalAutorizadas / $totalHoras) * 100) : 0;

        // ── Query base compartilhada (lancamentos filtrados)
        $lancBase = DB::table('lancamentos as l')
            ->join('users as u', 'u.id', '=', 'l.usuario_id')
            ->join('unidades_seo as us', 'us.cod_unidade_seo', '=', 'u.cod_unidade_seo')
            ->when($cods,     fn($q) => $q->whereIn('us.cod_unidade_seo', $cods))
            ->when($inicio,   fn($q) => $q->whereBetween('l.data_realizacao', [$inicio, $fim]))
            ->when($nome,     fn($q) => $q->where('u.name', $nome))
            ->when($tipo,     fn($q) => $q->where('l.tipo', $tipo))
            ->when($status,   fn($q) => $q->where('l.status', $status))
            ->when($situacao, fn($q) => $q->where('u.situacao', $situacao));

        // ── Horas por categoria
        $horasPorCategoria = (clone $lancBase)
            ->join('subcategorias as sc', 'sc.id', '=', 'l.id_subcategoria')
            ->join('categorias as cat', 'cat.id', '=', 'sc.id_categoria')
            ->select('cat.nome_categoria as nome', DB::raw('ROUND(SUM(l.carga_horaria)::numeric, 1) as horas'))
            ->groupBy('cat.id', 'cat.nome_categoria')
            ->orderByDesc('horas')
            ->get()
            ->map(fn($r) => ['nome' => $r->nome, 'horas' => (float) $r->horas])
            ->values()
            ->all();

        // ── Distribuição por status
        $totalGeral   = (clone $lancBase)->count() ?: 1;
        $distribuicao = (clone $lancBase)
            ->select('l.status as label', DB::raw('COUNT(*) as total'))
            ->groupBy('l.status')
            ->orderByDesc('total')
            ->get()
            ->map(fn($r) => [
                'label' => match ($r->label) {
                    'AUTORIZADO' => 'Autorizado',
                    'PENDENTE'   => 'Pendente',
                    'CANCELADO'  => 'Cancelado',
                    default      => ucfirst(strtolower($r->label ?? 'Outros')),
                },
                'value' => round(($r->total / $totalGeral) * 100),
            ])
            ->values();

        // ── Atividade recente
        $statusMap = ['AUTORIZADO' => 'Concluído', 'PENDENTE' => 'Em andamento', 'CANCELADO' => 'Cancelado'];

        $atividadeRecente = (clone $lancBase)
            ->join('subcategorias as sc', 'sc.id', '=', 'l.id_subcategoria')
            ->select('u.name as nome', 'sc.nome_subcategoria as treinamento', 'l.tipo', 'l.status', 'l.data_realizacao')
            ->orderByDesc('l.data_realizacao')
            ->limit(12)
            ->get()
            ->map(function ($r) use ($statusMap) {
                $data = Carbon::parse($r->data_realizacao);
                return [
                    'nome'        => $r->nome ?? '—',
                    'treinamento' => $r->treinamento ?? '—',
                    'tipo'        => $r->tipo ?? '—',
                    'status'      => $statusMap[$r->status] ?? ($r->status ?? '—'),
                    'data'        => $data->isToday() ? 'Hoje' : ($data->isYesterday() ? 'Ontem' : $data->locale('pt_BR')->translatedFormat('d M')),
                ];
            });

        // ── Evolução de horas ao longo do tempo
        if ($mes && $ano) {
            $evolucaoHoras = (clone $lancBase)
                ->selectRaw("DATE(l.data_realizacao) as periodo, ROUND(SUM(l.carga_horaria)::numeric,1) as total_horas")
                ->groupByRaw("DATE(l.data_realizacao)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo'    => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('d M'),
                    'totalHoras' => (float) $r->total_horas,
                ])
                ->values()->all();
            $granularidadeEvo = 'dia';
        } elseif ($ano) {
            $evolucaoHoras = (clone $lancBase)
                ->selectRaw("DATE_TRUNC('month', l.data_realizacao) as periodo, ROUND(SUM(l.carga_horaria)::numeric,1) as total_horas")
                ->groupByRaw("DATE_TRUNC('month', l.data_realizacao)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo'    => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('M Y'),
                    'totalHoras' => (float) $r->total_horas,
                ])
                ->values()->all();
            $granularidadeEvo = 'mes';
        } else {
            $evolucaoHoras = DB::table('lancamentos as l')
                ->join('users as u', 'u.id', '=', 'l.usuario_id')
                ->join('unidades_seo as us', 'us.cod_unidade_seo', '=', 'u.cod_unidade_seo')
                ->when($cods,     fn($q) => $q->whereIn('us.cod_unidade_seo', $cods))
                ->when($nome,     fn($q) => $q->where('u.name', $nome))
                ->when($tipo,     fn($q) => $q->where('l.tipo', $tipo))
                ->when($status,   fn($q) => $q->where('l.status', $status))
                ->when($situacao, fn($q) => $q->where('u.situacao', $situacao))
                ->where('l.data_realizacao', '>=', Carbon::now()->subMonths(11)->startOfMonth())
                ->selectRaw("DATE_TRUNC('month', l.data_realizacao) as periodo, ROUND(SUM(l.carga_horaria)::numeric,1) as total_horas")
                ->groupByRaw("DATE_TRUNC('month', l.data_realizacao)")
                ->orderBy('periodo')
                ->get()
                ->map(fn($r) => [
                    'periodo'    => Carbon::parse($r->periodo)->locale('pt_BR')->translatedFormat('M Y'),
                    'totalHoras' => (float) $r->total_horas,
                ])
                ->values()->all();
            $granularidadeEvo = 'mes';
        }

        // ── Opções de filtro para os selects do frontend
        $codsOriginais = array_column($unidadesInfo, 'cod');

        $nomesFunc = DB::table('users as u')
            ->join('unidades_seo as us', 'us.cod_unidade_seo', '=', 'u.cod_unidade_seo')
            ->when($cods,     fn($q) => $q->whereIn('us.cod_unidade_seo', $cods))
            ->when($situacao, fn($q) => $q->where('u.situacao', $situacao))
            ->select('u.name as nome')
            ->orderBy('u.name')
            ->distinct()
            ->pluck('nome')
            ->all();

        $estabelecimentosGestor = DB::table('unidades_seo as us')
            ->join('localizacoes as loc', 'loc.sigla_localizacao', '=', 'us.sigla_localizacao')
            ->join('estabelecimentos as est', 'est.cod_estabelecimento', '=', 'loc.cod_estabelecimento')
            ->whereIn('us.cod_unidade_seo', $codsOriginais)
            ->select('est.cod_estabelecimento', 'est.nome_estabelecimento')
            ->distinct()
            ->orderBy('est.nome_estabelecimento')
            ->get()
            ->map(fn($r) => ['cod' => $r->cod_estabelecimento, 'nome' => $r->nome_estabelecimento])
            ->all();

        return [
            'kpis' => [
                'totalHoras'            => number_format($totalHoras, 0, ',', '.'),
                'horasAutorizadas'      => number_format($totalAutorizadas, 0, ',', '.'),
                'totalFuncionarios'     => $totalFuncionarios,
                'funcionariosComTreino' => $funcionariosComTreino,
                'taxaConclusao'         => $taxaConclusao . '%',
            ],
            'funcionarios'        => $funcionarios,
            'maxHorasFuncionario' => $maxHorasFuncionario,
            'horasPorCategoria'   => $horasPorCategoria,
            'distribuicao'        => $distribuicao,
            'atividadeRecente'    => $atividadeRecente,
            'unidadesInfo'        => $unidadesInfo,
            'evolucaoHoras'       => $evolucaoHoras,
            'granularidadeEvo'    => $granularidadeEvo,
            'opcoesFiltro'        => [
                'nomes'            => $nomesFunc,
                'descricoes'       => array_column($unidadesInfo, 'descricao'),
                'estabelecimentos' => $estabelecimentosGestor,
            ],
        ];
    }

    public function opcoesFiltos(): array
    {
        $siglas = DB::table('unidades_seo')
            ->select('sigla_localizacao')
            ->distinct()
            ->orderBy('sigla_localizacao')
            ->pluck('sigla_localizacao')
            ->all();

        $descricoes = DB::table('unidades_seo')
            ->select('cod_unidade_seo', 'descricao_seo', 'sigla_localizacao')
            ->orderBy('descricao_seo')
            ->get()
            ->map(fn($r) => ['cod' => $r->cod_unidade_seo, 'descricao' => $r->descricao_seo, 'sigla' => $r->sigla_localizacao])
            ->all();

        $categorias = DB::table('categorias')
            ->select('id', 'nome_categoria')
            ->orderBy('nome_categoria')
            ->get()
            ->map(fn($r) => ['id' => $r->id, 'nome' => $r->nome_categoria])
            ->all();

        $subcategorias = DB::table('subcategorias')
            ->select('id', 'nome_subcategoria', 'id_categoria')
            ->orderBy('nome_subcategoria')
            ->get()
            ->map(fn($r) => ['id' => $r->id, 'nome' => $r->nome_subcategoria, 'id_categoria' => $r->id_categoria])
            ->all();

        $estabelecimentos = DB::table('estabelecimentos')
            ->select('cod_estabelecimento', 'nome_estabelecimento')
            ->orderBy('nome_estabelecimento')
            ->get()
            ->map(fn($r) => ['cod' => $r->cod_estabelecimento, 'nome' => $r->nome_estabelecimento])
            ->all();

        return compact('siglas', 'descricoes', 'categorias', 'subcategorias', 'estabelecimentos');
    }
}
