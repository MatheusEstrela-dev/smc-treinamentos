<?php

namespace App\Modules\Organizacao\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Organizacao\DTOs\LocalizacaoDTO;
use App\Modules\Organizacao\Requests\LocalizacaoRequest;
use App\Modules\Organizacao\Services\LocalizacaoService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class LocalizacaoController extends Controller
{
    public function __construct(private readonly LocalizacaoService $service) {}

    public function index(): Response
    {
        return Inertia::render('Organizacao/Localizacoes/Index', [
            'localizacoes' => $this->service->listar(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Organizacao/Localizacoes/Create');
    }

    public function store(LocalizacaoRequest $request): RedirectResponse
    {
        $this->service->criar(LocalizacaoDTO::fromRequest($request));
        return redirect()->route('localizacoes.index')->with('success', 'Localização criada.');
    }

    public function edit(string $id): Response
    {
        return Inertia::render('Organizacao/Localizacoes/Edit', [
            'localizacao' => $this->service->buscar($id),
        ]);
    }

    public function update(LocalizacaoRequest $request, string $id): RedirectResponse
    {
        $this->service->atualizar($id, LocalizacaoDTO::fromRequest($request));
        return redirect()->route('localizacoes.index')->with('success', 'Localização atualizada.');
    }

    public function destroy(string $id): RedirectResponse
    {
        $this->service->remover($id);
        return redirect()->route('localizacoes.index')->with('success', 'Localização removida.');
    }
}
