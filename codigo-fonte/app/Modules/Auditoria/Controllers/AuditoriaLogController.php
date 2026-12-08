<?php

namespace App\Modules\Auditoria\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auditoria\Models\AuditoriaLog;
use App\Modules\Auditoria\Services\AuditoriaLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditoriaLogController extends Controller
{
    public function __construct(private readonly AuditoriaLogService $service) {}

    public function index(Request $request): Response
    {
        $filtros = $request->only(['user', 'empresa_id', 'auditable_type', 'event', 'de', 'ate', 'ip']);

        return Inertia::render('Auditoria/Index', [
            'logs'    => $this->service->listar($filtros),
            'filtros' => $filtros,
            'eventos' => ['LOGIN', 'LOGOUT', 'LOGIN_FAILED', 'INSERT', 'UPDATE', 'DELETE'],
            'modelos' => AuditoriaLog::query()
                ->whereNotNull('auditable_type')
                ->distinct()
                ->pluck('auditable_type')
                ->map(fn($t) => ['value' => $t, 'label' => class_basename($t)])
                ->values(),
        ]);
    }

    public function show(string $id): Response
    {
        return Inertia::render('Auditoria/Show', [
            'log' => $this->service->buscar($id),
        ]);
    }
}
