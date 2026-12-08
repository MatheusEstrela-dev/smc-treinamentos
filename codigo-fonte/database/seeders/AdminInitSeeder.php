<?php

namespace Database\Seeders;

use App\Domain\Acl\Role as DomainRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AdminInitSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'config.manage',
            'unidades.view',
            'unidades.viewAny',
            'auditoria.view',
            'lancamentos.create',
            'lancamentos.approve',
            'system.logs.view',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        $adminRole  = Role::firstOrCreate(['name' => DomainRole::ADMIN,       'guard_name' => 'web']);
        $gestorRole = Role::firstOrCreate(['name' => DomainRole::GESTOR,      'guard_name' => 'web']);
        Role::firstOrCreate(['name' => DomainRole::FUNCIONARIO, 'guard_name' => 'web']);

        $adminRole->syncPermissions($permissions);
        $gestorRole->syncPermissions([
            'unidades.view', 'unidades.viewAny',
            'lancamentos.create', 'lancamentos.approve',
        ]);

        $perfis = [
            ['nome' => 'Admin',       'nivel_hierarquico' => 1],
            ['nome' => 'Gestor',      'nivel_hierarquico' => 2],
            ['nome' => 'Funcionario', 'nivel_hierarquico' => 3],
        ];
        $existentes = \Illuminate\Support\Facades\DB::table('perfis')->pluck('nome')->all();
        foreach ($perfis as $perfil) {
            if (in_array($perfil['nome'], $existentes, true)) continue;
            \Illuminate\Support\Facades\DB::table('perfis')->insert(array_merge($perfil, [
                'id'         => \Symfony\Component\Uid\Uuid::v7()->toRfc4122(),
                'permissoes' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }

        // admin: e-mail e senha vêm do ambiente (ADMIN_EMAIL, ADMIN_PASSWORD). Sem senha definida,
        // gera uma aleatória e mostra uma vez no terminal. Nenhuma senha fica escrita no código.
        $emailAdmin = env('ADMIN_EMAIL', 'admin@smc.local');
        $senhaAdmin = env('ADMIN_PASSWORD') ?: \Illuminate\Support\Str::password(16);
        if (! env('ADMIN_PASSWORD')) {
            $this->command?->warn("ADMIN_PASSWORD não definida. Senha gerada para {$emailAdmin}: {$senhaAdmin}");
        }

        $admin = User::firstOrCreate(
            ['email' => $emailAdmin],
            [
                'name'       => 'Administrador SMC',
                'cod_pessoa' => 'ADMIN01',
                'perfil'     => 'admin',
                'password'   => \Illuminate\Support\Facades\Hash::make($senhaAdmin),
                'situacao'   => 'NORMAL',
            ]
        );

        $admin->syncRoles([DomainRole::ADMIN]);
    }
}
