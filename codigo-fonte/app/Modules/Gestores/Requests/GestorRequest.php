<?php

namespace App\Modules\Gestores\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GestorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // authorization delegated to route middleware (can:config.manage)
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            'user_id'            => $isUpdate ? [] : ['required', 'integer', 'exists:users,id'],
            'unidades_seo_ids'   => ['required', 'array', 'min:1'],
            'unidades_seo_ids.*' => ['required', 'integer', 'exists:unidades_seo,cod_unidade_seo'],
        ];
    }
}
