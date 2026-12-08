<?php

namespace App\Modules\Treinamento\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Treinamento\Commands\AprovarLancamentoCommand;
use App\Modules\Treinamento\Commands\AtualizarLancamentoCommand;
use App\Modules\Treinamento\Commands\CriarLancamentoCommand;
use App\Modules\Treinamento\Commands\RejeitarLancamentoCommand;
use App\Modules\Treinamento\Commands\RemoverLancamentoCommand;
use App\Modules\Treinamento\Handlers\Commands\AprovarLancamentoHandler;
use App\Modules\Treinamento\Handlers\Commands\AtualizarLancamentoHandler;
use App\Modules\Treinamento\Handlers\Commands\CriarLancamentoHandler;
use App\Modules\Treinamento\Handlers\Commands\RejeitarLancamentoHandler;
use App\Modules\Treinamento\Handlers\Commands\RemoverLancamentoHandler;
use App\Modules\Treinamento\Handlers\Queries\ListarLancamentosHandler;
use App\Modules\Treinamento\Queries\ListarLancamentosQuery;
use App\Modules\Treinamento\Requests\LancamentoRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Categoria;
use App\Models\Subcategoria;

class LancamentoController extends Controller
{
    public function __construct(
        private readonly ListarLancamentosHandler   $listarHandler,
        private readonly CriarLancamentoHandler     $criarHandler,
        private readonly AtualizarLancamentoHandler $atualizarHandler,
        private readonly RemoverLancamentoHandler   $removerHandler,
        private readonly AprovarLancamentoHandler   $aprovarHandler,
        private readonly RejeitarLancamentoHandler  $rejeitarHandler,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Treinamento/Lancamentos/Index', [
            'lancamentos'   => $this->listarHandler->handle(new ListarLancamentosQuery()),
            'categorias'    => Categoria::orderBy('nome_categoria')->get(),
            'subcategorias' => Subcategoria::orderBy('nome_subcategoria')->get(),
        ]);
    }

    public function buscarFuncionario(Request $request): JsonResponse
    {
        $codPessoa = trim($request->query('cod_pessoa', ''));

        if ($codPessoa === '') {
            return response()->json(['found' => false]);
        }

        $usuario = User::where('cod_pessoa', $codPessoa)->first();

        if (!$usuario) {
            return response()->json(['found' => false]);
        }

        return response()->json(['found' => true, 'nome' => $usuario->name]);
    }

    public function store(LancamentoRequest $request): RedirectResponse
    {
        $cargaHorariaInput = $request->input('carga_horaria', '00:00');
        $parts = explode(':', $cargaHorariaInput);
        $horasDecimais = (float)$parts[0] + ((isset($parts[1]) ? (float)$parts[1] : 0) / 60);

        $usuarioId = (string) auth()->id();
        $codPessoa = (string) auth()->user()->cod_pessoa;

        if (auth()->user()->hasRole('admin') && $request->filled('cod_pessoa_alvo')) {
            $funcionario = User::where('cod_pessoa', $request->input('cod_pessoa_alvo'))->first();

            if (!$funcionario) {
                return redirect()->back()
                    ->withInput()
                    ->withErrors(['cod_pessoa_alvo' => 'Funcionário não encontrado para o código informado.']);
            }

            $usuarioId = (string) $funcionario->id;
            $codPessoa = (string) $funcionario->cod_pessoa;
        }

        $this->criarHandler->handle(new CriarLancamentoCommand(
            usuarioId:      $usuarioId,
            tipo:           strtoupper($request->input('tipo')),
            dataRealizacao: Carbon::parse($request->input('data_realizacao'))->setTimezone('America/Sao_Paulo'),
            codPessoa:      $codPessoa,
            metadados: [
                'nome_curso'      => $request->input('nome_curso'),
                'id_subcategoria' => $request->input('id_subcategoria'),
                'carga_horaria'   => $horasDecimais,
            ],
        ));

        return redirect()->route('lancamentos.index')->with('success', 'Lançamento registrado.');
    }

    public function update(LancamentoRequest $request, string $id): RedirectResponse
    {
        try {
            $this->atualizarHandler->handle(new AtualizarLancamentoCommand(
                id:             $id,
                tipo:           strtoupper($request->string('tipo')->value()),
                dataRealizacao: Carbon::parse($request->input('data_realizacao')),
                metadados:      $request->input('metadados'),
            ));
        } catch (\DomainException $e) {
            return redirect()->back()->withErrors(['status' => $e->getMessage()]);
        }

        return redirect()->route('lancamentos.index')->with('success', 'Lançamento atualizado.');
    }

    public function destroy(string $id): RedirectResponse
    {
        $this->removerHandler->handle(new RemoverLancamentoCommand($id));

        return redirect()->route('lancamentos.index')->with('success', 'Lançamento removido.');
    }

    public function aprovar(string $id): RedirectResponse
    {
        try {
            $this->aprovarHandler->handle(new AprovarLancamentoCommand($id));
        } catch (\DomainException $e) {
            return redirect()->back()->withErrors(['status' => $e->getMessage()]);
        }

        return redirect()->back()->with('success', 'Lançamento aprovado.');
    }

    public function rejeitar(string $id): RedirectResponse
    {
        try {
            $this->rejeitarHandler->handle(new RejeitarLancamentoCommand($id));
        } catch (\DomainException $e) {
            return redirect()->back()->withErrors(['status' => $e->getMessage()]);
        }

        return redirect()->back()->with('success', 'Lançamento rejeitado.');
    }
}
