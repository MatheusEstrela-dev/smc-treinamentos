<?php

namespace Database\Seeders;

use App\Models\User;
use Database\Seeders\FuncionariosSeeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // admin: e-mail e senha vêm do ambiente (ADMIN_EMAIL, ADMIN_PASSWORD). Sem senha definida,
        // gera uma aleatória e mostra uma vez no terminal. Nenhuma senha fica escrita no código.
        $emailAdmin = env('ADMIN_EMAIL', 'admin@smc.local');
        $senhaAdmin = env('ADMIN_PASSWORD') ?: \Illuminate\Support\Str::password(16);
        if (! env('ADMIN_PASSWORD')) {
            $this->command?->warn("ADMIN_PASSWORD não definida. Senha gerada para {$emailAdmin}: {$senhaAdmin}");
        }

        // Seed initial admin user
        User::firstOrCreate(
            ['email' => $emailAdmin],
            [
                'name'       => 'Administrador SMC',
                'cod_pessoa' => 'ADMIN01',
                'perfil'     => 'admin',
                'password'   => \Illuminate\Support\Facades\Hash::make($senhaAdmin),
                'situacao'   => 'NORMAL',
            ]
        );

        // Seed roles and assign admin role
        $this->call(RolesSeeder::class);

        // Seed permissions and assign to roles (reads from Permission::matrix())
        $this->call(PermissionSeeder::class);

        $this->call([
            PerfilSeeder::class,
            CategoriasSeeder::class,
            FuncionariosSeeder::class,
            GestorUnidadesSeeder::class,
            LancamentosSeeder::class,
        ]);
    }
}
