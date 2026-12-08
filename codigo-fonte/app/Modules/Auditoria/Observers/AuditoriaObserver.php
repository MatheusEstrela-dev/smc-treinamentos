<?php

namespace App\Modules\Auditoria\Observers;

use App\Modules\Auditoria\Models\AuditoriaLog;
use App\Modules\Organizacao\Models\Empresa;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class AuditoriaObserver
{
    /** Campos que nunca devem aparecer nos logs (segurança). */
    private const SENSITIVE = [
        'password', 'password_hash', 'remember_token',
        'two_factor_secret', 'two_factor_recovery_codes',
        'jwt_token', 'token', 'secret',
    ];

    public function created(Model $model): void
    {
        if ($model instanceof AuditoriaLog) return;

        try {
            $user = auth()->user();
            $new  = $this->sanitize($model->getAttributes());

            AuditoriaLog::create([
                'user_id'        => $user?->id,
                'user_nome'      => $user?->name,
                'user_cpf'       => $user?->cod_pessoa,
                'empresa_id'     => $this->resolveEmpresaId($model),
                'event'          => 'INSERT',
                'descricao'      => $this->describe('criou', $model),
                'auditable_type' => $model::class,
                'auditable_id'   => (string) $model->getKey(),
                'new_values'     => $new,
                'ip_address'     => $this->ip(),
                'user_agent'     => $this->ua(),
                'created_at'     => now(),
            ]);
        } catch (\Throwable $e) {
            Log::error('[Auditoria] Erro no observer created: ' . $e->getMessage(), [
                'model' => $model::class,
                'file'  => $e->getFile() . ':' . $e->getLine(),
            ]);
        }
    }

    public function updated(Model $model): void
    {
        if ($model instanceof AuditoriaLog) return;

        try {
            // Sem mudanças reais → não loga
            $dirty = $model->getDirty();
            $dirty = array_diff_key($dirty, array_flip(self::SENSITIVE));
            if (empty($dirty)) return;

            $user = auth()->user();
            $old  = $this->sanitize(array_intersect_key($model->getOriginal(), $dirty));
            $new  = $this->sanitize($dirty);

            AuditoriaLog::create([
                'user_id'        => $user?->id,
                'user_nome'      => $user?->name,
                'user_cpf'       => $user?->cod_pessoa,
                'empresa_id'     => $this->resolveEmpresaId($model),
                'event'          => 'UPDATE',
                'descricao'      => $this->describe('alterou', $model),
                'auditable_type' => $model::class,
                'auditable_id'   => (string) $model->getKey(),
                'old_values'     => $old,
                'new_values'     => $new,
                'ip_address'     => $this->ip(),
                'user_agent'     => $this->ua(),
                'created_at'     => now(),
            ]);
        } catch (\Throwable $e) {
            Log::error('[Auditoria] Erro no observer updated: ' . $e->getMessage(), [
                'model' => $model::class,
                'file'  => $e->getFile() . ':' . $e->getLine(),
            ]);
        }
    }

    public function deleted(Model $model): void
    {
        if ($model instanceof AuditoriaLog) return;

        try {
            $user = auth()->user();

            AuditoriaLog::create([
                'user_id'        => $user?->id,
                'user_nome'      => $user?->name,
                'user_cpf'       => $user?->cod_pessoa,
                'empresa_id'     => $this->resolveEmpresaId($model),
                'event'          => 'DELETE',
                'descricao'      => $this->describe('removeu', $model),
                'auditable_type' => $model::class,
                'auditable_id'   => (string) $model->getKey(),
                'old_values'     => $this->sanitize($model->getAttributes()),
                'ip_address'     => $this->ip(),
                'user_agent'     => $this->ua(),
                'created_at'     => now(),
            ]);
        } catch (\Throwable $e) {
            Log::error('[Auditoria] Erro no observer deleted: ' . $e->getMessage(), [
                'model' => $model::class,
                'file'  => $e->getFile() . ':' . $e->getLine(),
            ]);
        }
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private function sanitize(array $attrs): array
    {
        return array_diff_key($attrs, array_flip(self::SENSITIVE));
    }

    private function describe(string $verbo, Model $model): string
    {
        $label = class_basename($model);
        $id    = $model->getKey();
        $nome  = $model->name ?? $model->nome ?? $model->descricao ?? null;

        return $nome
            ? "{$verbo} {$label} \"{$nome}\" (#{$id})"
            : "{$verbo} {$label} #{$id}";
    }

    /**
     * IP real do cliente via X-Forwarded-For (Azure/proxies reversos).
     */
    private function ip(): ?string
    {
        try {
            $req = request();
            $forwarded = $req->header('X-Forwarded-For');
            if ($forwarded) {
                $first = trim(explode(',', $forwarded)[0]);
                if (filter_var($first, FILTER_VALIDATE_IP)) {
                    return $first;
                }
            }
            return $req->header('X-Real-IP') ?? $req->ip();
        } catch (\Throwable) {
            return null;
        }
    }

    private function ua(): ?string
    {
        try { return substr(request()->userAgent() ?? '', 0, 500); } catch (\Throwable) { return null; }
    }

    private function resolveEmpresaId(Model $model): ?int
    {
        if ($model instanceof Empresa)           return $model->id;
        if (isset($model->empresa_id))           return $model->empresa_id;
        if (method_exists($model, 'usuario') && $model->usuario?->unidadeSeo?->empresa_id) {
            return $model->usuario->unidadeSeo->empresa_id;
        }
        if (method_exists($model, 'unidadeSeo') && $model->unidadeSeo?->empresa_id) {
            return $model->unidadeSeo->empresa_id;
        }
        return null;
    }
}
