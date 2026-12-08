<?php

namespace App\Modules\Treinamento\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LancamentoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // authorization delegated to route middleware (can:lancamentos.create)
    }

    public function rules(): array
    {
        return [
            'tipo'            => ['required', 'string', 'in:CURSO,MENTORIA,TREINAMENTO'],
            'data_realizacao' => ['required', 'date', 'before_or_equal:today'],
            'cod_pessoa_alvo' => ['nullable', 'string'],
            'metadados'       => ['nullable', 'array'],
            'metadados.*'     => ['nullable'],
        ];
    }
}
