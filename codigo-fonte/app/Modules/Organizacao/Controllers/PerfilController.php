<?php

namespace App\Modules\Organizacao\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Organizacao\DTOs\PerfilDTO;
use App\Modules\Organizacao\Requests\PerfilRequest;
use App\Modules\Organizacao\Services\PerfilService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PerfilController extends Controller
{
    public function __construct(private readonly PerfilService $service) {}

    public function index(): Response
    {
        return Inertia::render('Organizacao/Perfis/Index', [
            'perfis' => $this->service->listar(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Organizacao/Perfis/Create');
    }

    public function store(PerfilRequest $request): RedirectResponse
    {
        $this->service->criar(PerfilDTO::fromRequest($request));
        return redirect()->route('perfis.index')->with('success', 'Perfil criado.');
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Organizacao/Perfis/Edit', [
            'perfil' => $this->service->buscar($id),
        ]);
    }

    public function update(PerfilRequest $request, string $id): RedirectResponse
    {
        $this->service->atualizar($id, PerfilDTO::fromRequest($request));
        return redirect()->route('perfis.index')->with('success', 'Perfil atualizado.');
    }

    public function destroy(string $id): RedirectResponse
    {
        $this->service->remover($id);
        return redirect()->route('perfis.index')->with('success', 'Perfil removido.');
    }
}
