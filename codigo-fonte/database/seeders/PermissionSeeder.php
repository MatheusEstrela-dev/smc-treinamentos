<?php

namespace Database\Seeders;

use App\Domain\Acl\Permission as AclPermission;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Limpa o cache antes de alterar permissões
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (AclPermission::matrix() as $roleName => $permissionNames) {
            $role = Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);

            foreach ($permissionNames as $permissionName) {
                $permission = Permission::firstOrCreate([
                    'name'       => $permissionName,
                    'guard_name' => 'web',
                ]);

                if (! $role->hasPermissionTo($permission)) {
                    $role->givePermissionTo($permission);
                }
            }
        }

        // Invalida o cache após as alterações
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
