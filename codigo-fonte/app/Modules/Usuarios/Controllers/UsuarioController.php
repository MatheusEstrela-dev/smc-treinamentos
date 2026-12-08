<?php

namespace App\Modules\Usuarios\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Organizacao\Models\Cargo;
use App\Modules\Organizacao\Models\UnidadeSeo;
use Illuminate\Http\Request;
use App\Modules\Usuarios\DTOs\UsuarioDTO;
use App\Modules\Usuarios\Requests\UsuarioRequest;
use App\Modules\Usuarios\Services\UsuarioService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class UsuarioController extends Controller
{
    public function __construct(private readonly UsuarioService $service) {}

    public function index(Request $request): Response
    {
        $filtros = $request->only(['q', 'cargo', 'setor', 'situacao']);

        return Inertia::render('Usuarios/Index', [
            'usuarios'  => $this->service->listar($filtros),
            'unidades'  => UnidadeSeo::select('cod_unidade_seo', 'sigla_localizacao', 'descricao_seo')->orderBy('descricao_seo')->get(),
            'cargos'    => Cargo::select('id', 'nome_cargo')->orderBy('nome_cargo')->get(),
            'situacoes' => ['NORMAL', 'AFASTADO'],
            'filtros'   => $filtros,
        ]);
    }

    public function store(UsuarioRequest $request): RedirectResponse
    {
        $this->service->criar(UsuarioDTO::fromRequest($request));
        return redirect()->route('usuarios.index')->with('success', 'Usuário criado com sucesso.');
    }

    public function show(int|string $id): Response
    {
        return Inertia::render('Usuarios/Show', [
            'usuario' => $this->service->buscar($id),
        ]);
    }

    public function update(UsuarioRequest $request, int|string $id): RedirectResponse
    {
        $this->service->atualizar($id, UsuarioDTO::fromRequest($request));
        return redirect()->route('usuarios.index')->with('success', 'Usuário atualizado.');
    }

    public function destroy(int|string $id): RedirectResponse
    {
        $this->service->remover($id);
        return redirect()->route('usuarios.index')->with('success', 'Usuário removido.');
    }

    public function destroyBulk(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids'   => 'required|array|min:1',
            'ids.*' => 'integer|exists:users,id',
        ]);

        $count = $this->service->removerMuitos($validated['ids']);

        return redirect()->route('usuarios.index')
            ->with('success', "{$count} usuário(s) removido(s) com sucesso.");
    }
}