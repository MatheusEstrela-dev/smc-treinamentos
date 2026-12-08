<?php

namespace App\Modules\Organizacao\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Organizacao\DTOs\EmpresaDTO;
use App\Modules\Organizacao\Requests\EmpresaRequest;
use App\Modules\Organizacao\Services\EmpresaService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EmpresaController extends Controller
{
    public function __construct(private readonly EmpresaService $service) {}

    public function index(): Response
    {
        return Inertia::render('Organizacao/Empresas/Index', [
            'empresas' => $this->service->listar(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Organizacao/Empresas/Create');
    }

    public function store(EmpresaRequest $request): RedirectResponse
    {
        $this->service->criar(EmpresaDTO::fromRequest($request));
        return redirect()->route('empresas.index')->with('success', 'Empresa criada com sucesso.');
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Organizacao/Empresas/Edit', [
            'empresa' => $this->service->buscar($id),
        ]);
    }

    public function update(EmpresaRequest $request, string $id): RedirectResponse
    {
        $this->service->atualizar($id, EmpresaDTO::fromRequest($request));
        return redirect()->route('empresas.index')->with('success', 'Empresa atualizada.');
    }

    public function destroy(string $id): RedirectResponse
    {
        $this->service->remover($id);
        return redirect()->route('empresas.index')->with('success', 'Empresa removida.');
    }
}
