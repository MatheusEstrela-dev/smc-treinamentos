<?php

namespace App\Modules\Treinamento\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HistoricoController extends Controller
{
    private const STATUS_VALIDOS = ['PENDENTE', 'AUTORIZADO', 'CANCELADO'];
    private const TIPOS_VALIDOS  = ['CURSO', 'MENTORIA', 'TREINAMENTO'];

    public function index(Request $request): Response
    {
        $user = $request->user();

        $filtros = $request->only(['q', 'unidade', 'status', 'tipo', 'inicio', 'fim']);
        $modo = $user?->hasRole('gestor') ? 'gestor' : ($user?->perfil ?? 'colaborador');
        $podeGerenciar = $user?->hasAnyRole(['gestor', 'admin']) ?? false;
        $unidades = $this->unidadesDisponiveisParaHistorico($user);

        $lancamentos = $this->aplicarFiltros(
                $this->lancamentosDoHistoricoQuery($user),
                $filtros
            )
            ->orderByDesc('l.data_realizacao')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Historico/Index', [
            'modo'          => $modo,
            'lancamentos'   => $lancamentos,
            'unidades'      => $unidades,
            'filtros'       => $filtros,
            'status'        => self::STATUS_VALIDOS,
            'tipos'         => ['CURSO', 'MENTORIA', 'TREINAMENTO'],
            'podeGerenciar' => $podeGerenciar,
        ]);
    }

    public function exportar(Request $request): StreamedResponse
    {
        $user    = $request->user();
        $filtros = $request->only(['q', 'unidade', 'status', 'tipo', 'inicio', 'fim']);

        $lancamentos = $this->aplicarFiltros(
                $this->lancamentosDoHistoricoQuery($user),
                $filtros
            )
            ->orderByDesc('l.data_realizacao')
            ->get();

        $filename = 'lancamentos_' . now()->format('Y-m-d_His') . '.csv';

        return response()->streamDownload(function () use ($lancamentos) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM — Excel pt-BR

            fputcsv($out, [
                'ID', 'Funcionario', 'Cod. Pessoa', 'Curso', 'Categoria',
                'Tipo', 'Carga Horaria (h)', 'Data', 'Status',
                'Sigla Unidade', 'Unidade SEO', 'Observacao',
            ], ';');

            foreach ($lancamentos as $l) {
                fputcsv($out, [
                    $l->id,
                    $l->funcionario,
                    $l->cod_pessoa,
                    $l->curso,
                    $l->categoria,
                    $l->tipo,
                    number_format((float) $l->carga_horaria, 2, ',', '.'),
                    \Carbon\Carbon::parse($l->data_realizacao)->format('d/m/Y'),
                    $l->status,
                    $l->sigla_localizacao,
                    $l->descricao_seo,
                    $l->observacao ?? '',
                ], ';');
            }

            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function atualizarStatus(Request $request, int|string $lancamento): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(self::STATUS_VALIDOS)],
        ]);

        $user = $request->user();
        $query = $user->hasRole('admin')
            ? $this->lancamentosBaseQuery()
            : $this->lancamentosDoGestorQuery($user);

        $registro = $query->where('l.id', $lancamento)->first();

        if (! $registro) {
            abort(404);
        }

        DB::table('lancamentos')
            ->where('id', $registro->id)
            ->update([
                'status'     => $data['status'],
                'updated_at' => now(),
            ]);

        return redirect()
            ->route('historico.index')
            ->with('success', 'Status atualizado com sucesso.');
    }

    public function destruirLancamento(Request $request, int|string $lancamento): RedirectResponse
    {
        $user = $request->user();
        $query = $user->hasRole('admin')
            ? $this->lancamentosBaseQuery()
            : $this->lancamentosDoGestorQuery($user);

        $registro = $query->where('l.id', $lancamento)->first();

        if (! $registro) {
            abort(404);
        }

        DB::table('lancamentos')
            ->where('id', $registro->id)
            ->delete();

        return redirect()
            ->route('historico.index')
            ->with('success', 'Registro removido do histórico.');
    }

    public function editarLancamento(Request $request, int|string $lancamento): RedirectResponse
    {
        $data = $request->validate([
            'status'          => ['required', 'string', Rule::in(self::STATUS_VALIDOS)],
            'tipo'            => ['required', 'string', Rule::in(self::TIPOS_VALIDOS)],
            'carga_horaria'   => ['required', 'numeric', 'min:0'],
            'data_realizacao' => ['required', 'date'],
            'observacao'      => ['nullable', 'string', 'max:1000'],
        ]);

        $registro = $this->lancamentosBaseQuery()
            ->where('l.id', $lancamento)
            ->first();

        if (! $registro) {
            abort(404);
        }

        DB::table('lancamentos')
            ->where('id', $registro->id)
            ->update([
                'status'          => $data['status'],
                'tipo'            => $data['tipo'],
                'carga_horaria'   => $data['carga_horaria'],
                'data_realizacao' => $data['data_realizacao'],
                'observacao'      => $data['observacao'],
                'updated_at'      => now(),
            ]);

        return redirect()
            ->route('historico.index')
            ->with('success', 'Registro atualizado com sucesso.');
    }

    private function unidadesDisponiveisParaHistorico(User $user)
    {
        if ($user->hasRole('gestor')) {
            $cods = $this->codsDoGestor($user);

            return DB::table('unidades_seo')
                ->select('cod_unidade_seo', 'sigla_localizacao', 'descricao_seo')
                ->whereIn('cod_unidade_seo', $cods)
                ->orderBy('descricao_seo')
                ->get();
        }

        if ($user->hasRole('admin')) {
            return DB::table('unidades_seo')
                ->select('cod_unidade_seo', 'sigla_localizacao', 'descricao_seo')
                ->orderBy('descricao_seo')
                ->get();
        }

        return DB::table('unidades_seo')
            ->select('cod_unidade_seo', 'sigla_localizacao', 'descricao_seo')
            ->where('cod_unidade_seo', $user->cod_unidade_seo)
            ->orderBy('descricao_seo')
            ->get();
    }

    private function aplicarFiltros($query, array $filtros)
    {
        return $query
            ->when(! empty($filtros['q']), function ($query) use ($filtros) {
                $q = $filtros['q'];

                $query->where(function ($sub) use ($q) {
                    $sub->where('u.name', 'like', "%{$q}%")
                        ->orWhere('u.cod_pessoa', 'like', "%{$q}%")
                        ->orWhere('sc.nome_subcategoria', 'like', "%{$q}%");
                });
            })
            ->when(! empty($filtros['unidade']), fn ($query) => $query->where('us.cod_unidade_seo', $filtros['unidade']))
            ->when(! empty($filtros['status']), fn ($query) => $query->where('l.status', $filtros['status']))
            ->when(! empty($filtros['tipo']), fn ($query) => $query->where('l.tipo', $filtros['tipo']))
            ->when(! empty($filtros['inicio']), fn ($query) => $query->whereDate('l.data_realizacao', '>=', $filtros['inicio']))
            ->when(! empty($filtros['fim']), fn ($query) => $query->whereDate('l.data_realizacao', '<=', $filtros['fim']));
    }

    private function lancamentosDoHistoricoQuery(User $user)
    {
        if ($user->hasRole('gestor')) {
            return $this->lancamentosDoGestorQuery($user);
        }

        $query = $this->lancamentosBaseQuery();

        if (! $user->hasRole('admin')) {
            $query->where('l.usuario_id', $user->id);
        }

        return $query;
    }

    private function lancamentosDoGestorQuery(User $gestor)
    {
        $cods = $this->codsDoGestor($gestor);

        return $this->lancamentosBaseQuery()
            ->whereIn('us.cod_unidade_seo', $cods);
    }

    private function codsDoGestor(User $gestor)
    {
        return $gestor->unidadesGerenciadas()
            ->pluck('unidades_seo.cod_unidade_seo')
            ->unique()
            ->values();
    }

    private function lancamentosBaseQuery()
    {
        return DB::table('lancamentos as l')
            ->join('users as u', 'u.id', '=', 'l.usuario_id')
            ->leftJoin('unidades_seo as us', 'us.cod_unidade_seo', '=', 'u.cod_unidade_seo')
            ->join('subcategorias as sc', 'sc.id', '=', 'l.id_subcategoria')
            ->join('categorias as cat', 'cat.id', '=', 'sc.id_categoria')
            ->whereNull('l.deleted_at')
            ->select([
                'l.id',
                'l.tipo',
                'l.status',
                'l.carga_horaria',
                'l.data_realizacao',
                'l.url_certificado',
                'l.observacao',
                'u.id as usuario_id',
                'u.name as funcionario',
                'u.cod_pessoa',
                'us.cod_unidade_seo',
                DB::raw("COALESCE(us.sigla_localizacao, '') as sigla_localizacao"),
                DB::raw("COALESCE(us.descricao_seo, 'Sem unidade') as descricao_seo"),
                'sc.nome_subcategoria as curso',
                'cat.nome_categoria as categoria',
            ]);
    }
}
