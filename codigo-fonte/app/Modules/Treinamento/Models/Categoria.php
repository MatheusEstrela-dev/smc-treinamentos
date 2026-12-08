<?php

namespace App\Modules\Treinamento\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Categoria extends Model
{
    protected $table = 'categorias';

    protected $fillable = ['nome_categoria'];

    public function subcategorias(): HasMany
    {
        return $this->hasMany(Subcategoria::class, 'id_categoria', 'id')
                    ->orderBy('nome_subcategoria');
    }
}
