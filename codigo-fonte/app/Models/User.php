<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
use Tymon\JWTAuth\Contracts\JWTSubject;
use App\Modules\Organizacao\Models\Cargo;
use App\Modules\Organizacao\Models\UnidadeSeo;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Modules\Treinamento\Models\Lancamento;

#[Fillable([
    'name',
    'email',
    'password',
    'cod_pessoa',        // ✅ matrícula
    'perfil',            // ✅ texto: "colaborador", "gestor", etc.
    'situacao',          // ✅ campo de status
    'cod_unidade_seo',   // ✅ FK para unidades_seo
    'id_cargo',          // ✅ FK para cargos
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasRoles, Notifiable;
    // ✅ SoftDeletes removido — deleted_at não existe no banco

    // Expõe aliases no JSON para compatibilidade com frontend
    protected $appends = ['codigo_pessoa', 'cargo'];

    /**
     * Alias: Azure usa "cod_pessoa"; código usa "codigo_pessoa".
     * O accessor garante compatibilidade sem mudar o schema.
     */
    public function getCodigoPessoaAttribute(): ?string
    {
        return $this->attributes['cod_pessoa'] ?? null;
    }

    // Alias: Azure usa "id_cargo" FK; frontend espera "cargo" como texto
    public function getCargoAttribute(): ?string
    {
        return $this->cargoInfo?->nome_cargo;
    }

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [
            'perfil' => $this->perfil,
        ];
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    // ✅ FK para unidades_seo via cod_unidade_seo
    public function unidadeSeo(): BelongsTo
    {
        return $this->belongsTo(UnidadeSeo::class, 'cod_unidade_seo', 'cod_unidade_seo');
    }

    // ✅ FK para cargos via id_cargo
    public function cargo(): BelongsTo
    {
        return $this->belongsTo(Cargo::class, 'id_cargo', 'id');
    }

    public function lancamentos(): HasMany
    {
        return $this->hasMany(Lancamento::class, 'usuario_id');
    }

    public function unidadesGerenciadas(): BelongsToMany
    {
        return $this->belongsToMany(
            UnidadeSeo::class,
            'gestor_unidades_seo',
            'cod_pessoa_gestor',  // FK na tabela pivot referenciando users.cod_pessoa
            'cod_unidade_seo',    // FK na tabela pivot referenciando unidades_seo.cod_unidade_seo
            'cod_pessoa',         // Chave local neste model (users.cod_pessoa)
            'cod_unidade_seo'     // Chave local no model relacionado (unidades_seo.cod_unidade_seo)
        );
    }
}