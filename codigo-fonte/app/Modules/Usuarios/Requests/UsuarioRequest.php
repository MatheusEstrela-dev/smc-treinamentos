<?php

namespace App\Modules\Usuarios\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UsuarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            'name'            => ['required', 'string', 'max:150'],
            'email'           => array_filter([
                'required', 'email',
                $isUpdate
                    ? 'unique:users,email,' . $this->route('usuario')
                    : 'unique:users,email',
            ]),
            'cod_pessoa'      => ['required', 'string', 'max:50'],
            'perfil'          => ['required', 'string', 'max:100'],           // ✅ texto livre
            'id_cargo'        => ['nullable', 'integer', 'exists:cargos,id'], // ✅ FK bigint
            'cod_unidade_seo' => ['nullable', 'integer',                      // ✅ FK integer
                                  'exists:unidades_seo,cod_unidade_seo'],
            'role'            => ['required', 'in:admin,gestor,funcionario'],
            'password'        => $isUpdate
                                    ? ['nullable', 'string', 'min:8']
                                    : ['required', 'string', 'min:8'],
        ];
    }
}