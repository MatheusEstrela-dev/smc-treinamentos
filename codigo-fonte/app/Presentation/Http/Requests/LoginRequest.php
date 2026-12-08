<?php

declare(strict_types=1);

namespace App\Presentation\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'codigo_pessoa' => ['required', 'string', 'max:50'],
            'password'      => ['required', 'string', 'min:8'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'codigo_pessoa.required' => 'O campo código pessoa é obrigatório.',
            'codigo_pessoa.max'      => 'O código pessoa deve ter no máximo 50 caracteres.',
            'password.required'      => 'O campo senha é obrigatório.',
            'password.min'           => 'A senha deve ter pelo menos 8 caracteres.',
        ];
    }
}
