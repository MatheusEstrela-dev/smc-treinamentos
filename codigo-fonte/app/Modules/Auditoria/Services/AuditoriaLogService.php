<?php

namespace App\Modules\Auditoria\Services;

use App\Modules\Auditoria\Models\AuditoriaLog;
use Illuminate\Pagination\LengthAwarePaginator;

class AuditoriaLogService
{
    public function listar(array $filtros = []): LengthAwarePaginator
    {
        $query = AuditoriaLog::query()
            ->select(['id', 'user_id', 'user_nome', 'user_cpf', 'empresa_id',
                      'event', 'descricao', 'auditable_type', 'auditable_id',
                      'ip_address', 'created_at'])
            ->latest('created_at');

        if (! empty($filtros['user'])) {
            $q = $filtros['user'];
            $query->where(fn($w) => $w
                ->where('user_nome', 'ilike', "%{$q}%")
                ->orWhere('user_cpf', 'like', "%{$q}%")
            );
        }
        if (! empty($filtros['empresa_id'])) {
            $query->where('empresa_id', $filtros['empresa_id']);
        }
        if (! empty($filtros['auditable_type'])) {
            $query->where('auditable_type', 'like', '%'.$filtros['auditable_type'].'%');
        }
        if (! empty($filtros['event'])) {
            $query->where('event', strtoupper($filtros['event']));
        }
        if (! empty($filtros['de'])) {
            $query->where('created_at', '>=', $filtros['de'].' 00:00:00');
        }
        if (! empty($filtros['ate'])) {
            $query->where('created_at', '<=', $filtros['ate'].' 23:59:59');
        }
        if (! empty($filtros['ip'])) {
            $query->where('ip_address', 'like', '%'.$filtros['ip'].'%');
        }

        return $query->paginate(25)->withQueryString();
    }

    public function buscar(string $id): AuditoriaLog
    {
        return AuditoriaLog::findOrFail($id);
    }
}
