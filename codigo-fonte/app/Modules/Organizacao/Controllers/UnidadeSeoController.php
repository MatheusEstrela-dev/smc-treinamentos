<?php

namespace App\Modules\Organizacao\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Organizacao\DTOs\UnidadeSeoDTO;
use App\Modules\Organizacao\Requests\UnidadeSeoRequest;
use App\Modules\Organizacao\Services\UnidadeSeoService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class UnidadeSeoController extends Controller
{
    public function __construct(private readonly UnidadeSeoService $service) {}

    public function index(): Response
    {
        return Inertia::render('Organizacao/UnidadesSeo/Index', [
            'unidades' => $this->service->listar(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Organizacao/UnidadesSeo/Create');
    }

    public function store(UnidadeSeoRequest $request): RedirectResponse
    {
        $this->service->criar(UnidadeSeoDTO::fromRequest($request));
        return redirect()->route('unidades-seo.index')->with('success', 'Unidade criada.');
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Organizacao/UnidadesSeo/Edit', [
            'unidade' => $this->service->buscar($id),
        ]);
    }

    public function update(UnidadeSeoRequest $request, string $id): RedirectResponse
    {
        $this->service->atualizar($id, UnidadeSeoDTO::fromRequest($request));
        return redirect()->route('unidades-seo.index')->with('success', 'Unidade atualizada.');
    }

    public function destroy(string $id): RedirectResponse
    {
        $this->service->remover($id);
        return redirect()->route('unidades-seo.index')->with('success', 'Unidade removida.');
    }
}
