<?php

namespace App\Modules\Organizacao\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LocalizacaoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // authorization delegated to route middleware (can:config.manage)
    }

    public function rules(): array
    {
        return [
            'localizavel_id'   => ['required', 'uuid'],
            'localizavel_type' => ['required', 'string', 'in:App\Modules\Organizacao\Models\Empresa,App\Modules\Organizacao\Models\UnidadeSeo'],
            'cod_localizacao'  => ['required', 'string', 'max:50'],
            'coordenadas'      => ['nullable', 'string', 'regex:/^\(-?\d+(\.\d+)?,-?\d+(\.\d+)?\)$/'],
        ];
    }
}
