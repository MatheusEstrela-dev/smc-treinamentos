<?php

namespace Database\Seeders;

use App\Domain\Acl\Role as DomainRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create all permissions required by routes
        $allPermissions = [
            'config.manage',
            'unidades.view',
            'unidades.viewAny',
            'auditoria.view',
            'lancamentos.create',
            'lancamentos.approve',
            'system.logs.view',
        ];

        foreach ($allPermissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        // Create roles using canonical slugs from Domain layer (guard: web = Inertia pages)
        $adminRole  = Role::firstOrCreate(['name' => DomainRole::ADMIN,       'guard_name' => 'web']);
        $gestorRole = Role::firstOrCreate(['name' => DomainRole::GESTOR,      'guard_name' => 'web']);
        Role::firstOrCreate(['name' => DomainRole::FUNCIONARIO, 'guard_name' => 'web']);

        // Admin gets all permissions
        $adminRole->syncPermissions($allPermissions);

        // Gestor gets operational permissions (not config.manage)
        $gestorRole->syncPermissions([
            'unidades.view',
            'unidades.viewAny',
            'lancamentos.create',
            'lancamentos.approve',
        ]);

        // Assign admin role to seed user if it exists
        $admin = User::where('email', 'admin@smc.local')->first();
        if ($admin) {
            $admin->syncRoles([DomainRole::ADMIN]);
        }
    }
}
