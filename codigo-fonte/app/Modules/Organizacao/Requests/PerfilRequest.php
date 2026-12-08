<?php

namespace App\Modules\Organizacao\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PerfilRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // authorization delegated to route middleware (can:config.manage)
    }

    public function rules(): array
    {
        return [
            'nome'              => ['required', 'string', 'max:50'],
            'nivel_hierarquico' => ['required', 'integer', 'between:1,3'],
            'permissoes'        => ['nullable', 'array'],
        ];
    }
}
