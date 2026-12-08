<?php

namespace Tests\Feature\Auth;

use App\Domain\Acl\Role;
use App\Models\User;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tymon\JWTAuth\Facades\JWTAuth;

class EnsureRoleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        \App\Infrastructure\Auth\Providers\GateServiceProvider::seedRolesAndPermissions();
    }

    public function test_unauthenticated_user_cannot_access_admin_logs(): void
    {
        $response = $this->get('/admin/logs');

        // JWTFromCookie redirects to login before EnsureRole runs
        $response->assertRedirect(route('login'));
    }

    public function test_funcionario_is_forbidden_from_admin_logs(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::FUNCIONARIO);
        $token = JWTAuth::fromUser($user);

        $response = $this->withCookie('auth_token', $token)->get('/admin/logs');

        $response->assertStatus(403);
    }

    public function test_gestor_is_forbidden_from_admin_logs(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::GESTOR);
        $token = JWTAuth::fromUser($user);

        $response = $this->withCookie('auth_token', $token)->get('/admin/logs');

        $response->assertStatus(403);
    }

    public function test_admin_can_access_admin_logs(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::ADMIN);
        $token = JWTAuth::fromUser($user);

        $response = $this->withCookie('auth_token', $token)->get('/admin/logs');

        // 200 or any non-403/non-redirect
        $this->assertNotEquals(403, $response->getStatusCode());
        $this->assertNotEquals(302, $response->getStatusCode());
    }

    public function test_ensure_role_returns_json_403_for_api_requests(): void
    {
        $user = User::factory()->create();
        $user->assignRole(Role::FUNCIONARIO);
        $token = JWTAuth::fromUser($user);

        $response = $this->withCredentials()
            ->withCookie('auth_token', $token)
            ->getJson('/admin/logs');

        $response->assertStatus(403)
            ->assertJson(['message' => 'Acesso negado.']);
    }
}
