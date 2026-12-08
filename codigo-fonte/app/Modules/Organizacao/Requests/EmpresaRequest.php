<?php

namespace App\Modules\Organizacao\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EmpresaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // authorization delegated to route middleware (can:config.manage)
    }

    public function rules(): array
    {
        $empresaId = $this->route('empresa')?->getKey();

        return [
            'codigo_estabelecimento' => ['required', 'string', 'max:50', "unique:empresas,codigo_estabelecimento,{$empresaId}"],
            'nome_estabelecimento'   => ['required', 'string', 'max:150'],
            'configs_polimorficas'   => ['nullable', 'array'],
        ];
    }
}
