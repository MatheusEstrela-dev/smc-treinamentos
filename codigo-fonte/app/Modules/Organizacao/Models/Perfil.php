<?php

namespace App\Modules\Organizacao\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Symfony\Component\Uid\Uuid;

class Perfil extends Model
{
    use HasUuids;

    protected $table = 'perfis';

    protected $fillable = ['nome', 'nivel_hierarquico', 'permissoes'];

    protected $casts = ['permissoes' => 'array'];

    public function newUniqueId(): string
    {
        return Uuid::v7()->toRfc4122();
    }

    public function usuarios(): HasMany
    {
        return $this->hasMany(\App\Models\User::class, 'perfil_id');
    }
}
