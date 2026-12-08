<?php

namespace App\Modules\Treinamento\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\User;
use App\Models\Subcategoria;

class Lancamento extends Model
{
    protected $table = 'lancamentos';

    protected $fillable = [
        'cod_pessoa',
        'usuario_id',
        'id_subcategoria',
        'carga_horaria',
        'tipo',
        'status',
        'data_realizacao',
        'observacao',
    ];

    protected $casts = [
        'data_realizacao' => 'datetime',
        'carga_horaria'   => 'float',
    ];

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'usuario_id');
    }

    public function subcategoria(): BelongsTo
    {
        return $this->belongsTo(Subcategoria::class, 'id_subcategoria');
    }
}