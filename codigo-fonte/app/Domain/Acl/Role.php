<?php

declare(strict_types=1);

namespace App\Domain\Acl;

/**
 * Slugs canônicos dos perfis da plataforma SMC.
 *
 * Sincronizados com PERFIS.nome no banco de dados.
 * nivel_hierarquico: Admin=1, Gestor=2, Funcionario=3
 */
final class Role
{
    public const ADMIN       = 'admin';
    public const GESTOR      = 'gestor';
    public const FUNCIONARIO = 'funcionario';

    /** Retorna todos os slugs em ordem hierárquica (menor = mais permissivo). */
    public static function all(): array
    {
        return [self::ADMIN, self::GESTOR, self::FUNCIONARIO];
    }

    /** Retorna o nível hierárquico numérico de um role (1, 2 ou 3). */
    public static function level(string $role): int
    {
        return match ($role) {
            self::ADMIN       => 1,
            self::GESTOR      => 2,
            self::FUNCIONARIO => 3,
            default           => 99,
        };
    }
}
