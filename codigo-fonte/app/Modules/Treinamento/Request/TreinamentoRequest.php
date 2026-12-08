<?php

namespace App\Modules\Treinamento\Request;

use Illuminate\Foundation\Http\FormRequest;

class TreinamentoRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email', 'max:255'],
        ];
    }
}
