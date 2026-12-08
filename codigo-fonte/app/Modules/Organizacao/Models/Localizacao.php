<?php

namespace App\Modules\Organizacao\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Symfony\Component\Uid\Uuid;

class Localizacao extends Model
{
    use HasUuids;

    protected $table = 'localizacoes';

    protected $fillable = ['localizavel_id', 'localizavel_type', 'cod_localizacao', 'coordenadas'];

    public function newUniqueId(): string
    {
        return Uuid::v7()->toRfc4122();
    }

    public function localizavel(): MorphTo
    {
        return $this->morphTo('localizavel');
    }
}
