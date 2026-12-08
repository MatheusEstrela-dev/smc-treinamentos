<?php

namespace App\Modules\Treinamento\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int    $id
 * @property string $email
 */
class TreinamentoModel extends Model
{
    protected $table    = 'treinamentos';
    protected $fillable = ['email'];
}
