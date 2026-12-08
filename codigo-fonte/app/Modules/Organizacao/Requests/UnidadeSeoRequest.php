<?php

namespace App\Modules\Organizacao\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UnidadeSeoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $unidadeId = $this->route('unidades_seo')?->getKey();

        return [
            'empresa_id'        => ['required', 'string', 'uuid', 'exists:empresas,id'],
            'descricao_seo'     => ['required', 'string', 'max:150'],
            'sigla_localizacao' => ['required', 'string', 'max:50',
                "unique:unidades_seo,sigla_localizacao,{$unidadeId},cod_unidade_seo"],
        ];
    }
}