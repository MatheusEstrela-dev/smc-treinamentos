<?php

namespace App\Infrastructure\Auth\Providers;

use App\Domain\Acl\Permission;
use App\Domain\Acl\Role;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Spatie\Permission\Models\Permission as SpatiePermission;
use Spatie\Permission\Models\Role as SpatieRole;

/**
 * Configura o sistema de autorização da plataforma SMC.
 *
 * - Garante que roles e permissões do Permission::matrix() existam no banco (idempotente)
 * - Define Gate hierárquico 'at-least' para checagens de nível mínimo de papel
 */
final class GateServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Seed apenas em contexto de console (artisan db:seed, migrations, testes via setUp).
        // Em requisições HTTP isso custaria 50-80 queries por boot — desnecessário.
        if (app()->runningInConsole()) {
            static::seedRolesAndPermissions();
        }

        $this->defineHierarchicalGate();
    }

    /**
     * Cria roles e permissões no banco se ainda não existirem.
     * Operação idempotente — segura em múltiplos boots.
     *
     * Exposta como método estático público para que testes com RefreshDatabase
     * possam re-semear o banco após as migrações serem executadas:
     *   GateServiceProvider::seedRolesAndPermissions()
     *
     * A exceção é capturada silenciosamente para tolerar o boot inicial em
     * ambientes de teste onde as migrações ainda não foram executadas.
     */
    public static function seedRolesAndPermissions(): void
    {
        try {
            // Cria todas as permissões únicas
            foreach (Permission::all() as $permissionName) {
                SpatiePermission::firstOrCreate(
                    ['name' => $permissionName, 'guard_name' => 'web']
                );
            }

            // Cria roles e atribui permissões conforme a matriz
            foreach (Permission::matrix() as $roleName => $permissions) {
                $role = SpatieRole::firstOrCreate(
                    ['name' => $roleName, 'guard_name' => 'web']
                );
                $role->syncPermissions($permissions);
            }
        } catch (\Exception $e) {
            // Silencioso em boot sem DB (ex: testes com RefreshDatabase antes das migrações).
        }
    }

    /**
     * Gate hierárquico: Gate::check('at-least', Role::GESTOR)
     *
     * Retorna true se o usuário tiver um papel com nível ≤ ao papel mínimo exigido.
     * Admin (level 1) passa em qualquer verificação de gestor (level 2) ou funcionário (level 3).
     */
    private function defineHierarchicalGate(): void
    {
        Gate::define('at-least', function ($user, string $minRole): bool {
            $requiredLevel = Role::level($minRole);

            foreach ($user->getRoleNames() as $roleName) {
                if (Role::level($roleName) <= $requiredLevel) {
                    return true;
                }
            }

            return false;
        });
    }
}
