<?php
namespace App\Modules\Organizacao\Models;

use Illuminate\Database\Eloquent\Model;
// ✅ Removido: HasUuids, SoftDeletes
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use App\Modules\Organizacao\Models\Localizacao;

class UnidadeSeo extends Model
{
    protected $table = 'unidades_seo';
    protected $primaryKey = 'cod_unidade_seo'; // ✅ PK real
    public $incrementing = true;               // ✅ é integer auto-increment
    protected $keyType = 'int';                // ✅ não é UUID

    protected $fillable = [
        'empresa_id',
        'descricao_seo',      // ✅ era nome_unidade
        'sigla_localizacao',  // ✅ era codigo_unidade
    ];

    public function empresa(): BelongsTo
    {
        return $this->attributes['cod_unidade_seo'] ?? null;
    }

    public function getNomeUnidadeAttribute(): ?string
    {
        return $this->hasMany(\App\Models\User::class, 'unidades_seo_id', 'cod_unidade_seo');
    }

    public function usuarios(): HasMany
    {
        return $this->belongsToMany(
            \App\Models\User::class,
            'gestor_unidades_seo',
            'unidades_seo_id',
            'user_id'
        );
    }

    public function gestores(): BelongsToMany
    {
        return $this->belongsToMany(\App\Models\User::class, 'gestor_unidades_seo', 'cod_unidade_seo', 'cod_pessoa_gestor', 'cod_unidade_seo', 'cod_pessoa');
    }
}
