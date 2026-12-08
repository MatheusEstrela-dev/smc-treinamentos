<?php

namespace Tests\Feature\Auth;

use App\Domain\Acl\Permission;
use App\Domain\Acl\Role;
use App\Models\User;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

class GateTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Após RefreshDatabase recriar o schema, precisamos garantir que os roles
     * e permissões existam no banco antes de cada teste.
     * GateServiceProvider::boot() é chamado antes das migrações e ignora erros
     * silenciosamente; por isso re-executamos a semeadura aqui.
     */
    protected function setUp(): void
    {
        parent::setUp();
        \App\Infrastructure\Auth\Providers\GateServiceProvider::seedRolesAndPermissions();
    }

    // ─── at-least gate (hierarchical) ───────────────────────────────────────

    public function test_admin_satisfies_at_least_admin(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::ADMIN);

        $this->assertTrue($user->can('at-least', Role::ADMIN));
    }

    public function test_admin_satisfies_at_least_gestor(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::ADMIN);

        $this->assertTrue($user->can('at-least', Role::GESTOR));
    }

    public function test_admin_satisfies_at_least_funcionario(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::ADMIN);

        $this->assertTrue($user->can('at-least', Role::FUNCIONARIO));
    }

    public function test_gestor_satisfies_at_least_gestor(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::GESTOR);

        $this->assertTrue($user->can('at-least', Role::GESTOR));
    }

    public function test_gestor_does_not_satisfy_at_least_admin(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::GESTOR);

        $this->assertFalse($user->can('at-least', Role::ADMIN));
    }

    public function test_funcionario_does_not_satisfy_at_least_gestor(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::FUNCIONARIO);

        $this->assertFalse($user->can('at-least', Role::GESTOR));
    }

    // ─── Spatie permission matrix ────────────────────────────────────────────

    public function test_admin_has_lancamento_approve_permission(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::ADMIN);

        $this->assertTrue($user->can(Permission::LANCAMENTO_APPROVE));
    }

    public function test_gestor_has_lancamento_approve_permission(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::GESTOR);

        $this->assertTrue($user->can(Permission::LANCAMENTO_APPROVE));
    }

    public function test_funcionario_does_not_have_lancamento_approve(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::FUNCIONARIO);

        $this->assertFalse($user->can(Permission::LANCAMENTO_APPROVE));
    }

    public function test_funcionario_can_create_lancamento(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::FUNCIONARIO);

        $this->assertTrue($user->can(Permission::LANCAMENTO_CREATE));
    }

    // ─── HandleInertiaRequests shares permissions ────────────────────────────

    public function test_inertia_shares_permissions_via_jwt_cookie(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::GESTOR);

        $token = \Tymon\JWTAuth\Facades\JWTAuth::fromUser($user);

        // Fluxo completo: JWT cookie → JWTFromCookie → auth()->setUser() → HandleInertiaRequests
        $response = $this->withCookie('auth_token', $token)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->has('auth.user.permissions')
                 ->where('auth.user.role', Role::GESTOR)
        );
    }

    public function test_gestor_permissions_are_subset_of_admin_permissions(): void
    {
        // Verifica via Permission::matrix() (sem HTTP) que o gestor não recebe
        // permissões exclusivas do admin — cobertura rápida e sem overhead de rede.
        $adminPerms  = Permission::matrix()[Role::ADMIN];
        $gestorPerms = Permission::matrix()[Role::GESTOR];

        // Gestor tem lancamentos.approve
        $this->assertContains(Permission::LANCAMENTO_APPROVE, $gestorPerms);
        // Gestor NÃO tem usuarios.viewAny (exclusivo do admin)
        $this->assertNotContains(Permission::USUARIO_VIEW_ANY, $gestorPerms);
        // Admin tem todos os perms do gestor (hierarquia)
        foreach ($gestorPerms as $perm) {
            $this->assertContains($perm, $adminPerms, "Admin should have permission '$perm' that gestor has");
        }
    }
}
