<?php

namespace App\Modules\Usuarios\DTOs;

use App\Modules\Usuarios\Requests\UsuarioRequest;

readonly class UsuarioDTO
{
    public function __construct(
        public string  $name,
        public string  $email,
        public string  $codPessoa,
        public string  $perfil,          // ✅ texto livre, era: perfilId (UUID)
        public ?int    $idCargo,         // ✅ FK bigint, era: cargo (string livre)
        public ?int    $codUnidadeSeo,   // ✅ FK integer, era: unidadesSeoId (UUID)
        public string  $role,
        public ?string $password,
    ) {}

    public static function fromRequest(UsuarioRequest $request): self
    {
        return new self(
            name:          $request->string('name')->toString(),
            email:         $request->string('email')->toString(),
            codPessoa:     $request->string('cod_pessoa')->toString(),
            perfil:        $request->string('perfil')->toString(),
            idCargo:       $request->input('id_cargo') ? (int) $request->input('id_cargo') : null,
            codUnidadeSeo: $request->input('cod_unidade_seo') ? (int) $request->input('cod_unidade_seo') : null,
            role:          $request->string('role')->toString(),
            password:      $request->input('password'),
        );
    }
}
