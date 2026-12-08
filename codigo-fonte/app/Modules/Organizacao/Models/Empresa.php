<?php

namespace App\Modules\Organizacao\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Symfony\Component\Uid\Uuid;
use App\Modules\Organizacao\Models\Localizacao;

class Empresa extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'empresas';

    protected $fillable = [
        'codigo_estabelecimento',
        'nome_estabelecimento',
        'configs_polimorficas',
    ];

    protected $casts = [
        'configs_polimorficas' => 'array',
    ];

    public function newUniqueId(): string
    {
        return Uuid::v7()->toRfc4122();
    }

    public function unidadesSeo(): HasMany
    {
        return $this->hasMany(UnidadeSeo::class, 'empresa_id');
    }

    public function localizacoes(): MorphMany
    {
        return $this->morphMany(Localizacao::class, 'localizavel');
    }

    // auditoriaLogs() will reference AuditoriaLog once Task 10 creates it
    // Leave it out for now — can be added in Task 10
}
