<?php

namespace App\Modules\Organizacao\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cargo extends Model
{
    protected $table = 'cargos';

    protected $fillable = ['nome_cargo'];

    public function usuarios(): HasMany
    {
        return $this->hasMany(\App\Models\User::class, 'id_cargo', 'id');
    }
}
