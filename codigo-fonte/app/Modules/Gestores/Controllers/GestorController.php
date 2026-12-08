<?php

namespace App\Modules\Gestores\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Gestores\DTOs\GestorDTO;
use App\Modules\Gestores\Requests\GestorRequest;
use App\Modules\Gestores\Services\GestorService;
use App\Modules\Organizacao\Models\UnidadeSeo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GestorController extends Controller
{
    public function __construct(private readonly GestorService $service) {}

    public function index(Request $request): Response
    {
        return Inertia::render('Gestores/Index', [
            'gestores' => $this->service->listar($request->q, $request->setor),
            'unidades' => UnidadeSeo::select('cod_unidade_seo', 'sigla_localizacao', 'descricao_seo')->get(),
            'usuarios' => User::whereDoesntHave('roles', fn ($q) => $q->where('name', 'gestor'))
                ->select('id', 'name', 'cod_pessoa')
                ->orderBy('name')
                ->get(),
            'filtros'  => ['q' => $request->q, 'setor' => $request->setor],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Gestores/Create', [
            'unidades' => UnidadeSeo::select('cod_unidade_seo', 'sigla_localizacao', 'descricao_seo')->get(),
        ]);
    }

    public function store(GestorRequest $request): RedirectResponse
    {
        $this->service->criar(GestorDTO::fromRequest($request));
        return redirect()->route('gestores.index')->with('success', 'Gestor criado com sucesso.');
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Gestores/Edit', [
            'gestor'   => $this->service->buscar($id),
            'unidades' => UnidadeSeo::select('cod_unidade_seo', 'sigla_localizacao', 'descricao_seo')->get(),
        ]);
    }

    public function update(GestorRequest $request, int $id): RedirectResponse
    {
        $this->service->atualizar($id, GestorDTO::fromRequest($request));
        return redirect()->route('gestores.index')->with('success', 'Gestor atualizado.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $this->service->remover($id);
        return redirect()->route('gestores.index')->with('success', 'Gestor removido.');
    }
}
