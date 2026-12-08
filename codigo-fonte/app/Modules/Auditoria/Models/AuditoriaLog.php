<?php

namespace App\Modules\Auditoria\Models;

use App\Models\User;
use App\Modules\Organizacao\Models\Empresa;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Str;

class AuditoriaLog extends Model
{
    use HasUuids;

    protected $table = 'auditoria_log';

    // Imutável — sem updated_at
    public $timestamps = false;

    protected $fillable = [
        'id',
        'user_id', 'user_nome', 'user_cpf',
        'empresa_id',
        'event', 'descricao',
        'auditable_type', 'auditable_id',
        'old_values', 'new_values',
        'ip_address', 'user_agent',
        'created_at',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
        'created_at' => 'datetime',
    ];

    /**
     * Usa o gerador de UUID nativo do Laravel (Str::orderedUuid) — sem
     * dependência de symfony/uid que não está no composer.json direto.
     */
    public function newUniqueId(): string
    {
        return (string) Str::orderedUuid();
    }

    // ─── Relationships ────────────────────────────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function empresa(): BelongsTo
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }

    public function auditable(): MorphTo
    {
        return $this->morphTo('auditable');
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    public function getModelLabelAttribute(): string
    {
        return match (true) {
            str_ends_with($this->auditable_type ?? '', 'User')         => 'Usuário',
            str_ends_with($this->auditable_type ?? '', 'Lancamento')   => 'Lançamento',
            str_ends_with($this->auditable_type ?? '', 'Empresa')      => 'Empresa',
            str_ends_with($this->auditable_type ?? '', 'UnidadeSeo')   => 'Unidade SEO',
            str_ends_with($this->auditable_type ?? '', 'Perfil')       => 'Perfil',
            str_ends_with($this->auditable_type ?? '', 'Categoria')    => 'Categoria',
            str_ends_with($this->auditable_type ?? '', 'Subcategoria') => 'Subcategoria',
            $this->auditable_type === null                             => 'Sistema',
            default => class_basename($this->auditable_type),
        };
    }

    public function getEventColorAttribute(): string
    {
        return match ($this->event) {
            'INSERT'       => 'green',
            'UPDATE'       => 'blue',
            'DELETE'       => 'red',
            'LOGIN'        => 'teal',
            'LOGOUT'       => 'gray',
            'LOGIN_FAILED' => 'orange',
            default        => 'gray',
        };
    }
}
