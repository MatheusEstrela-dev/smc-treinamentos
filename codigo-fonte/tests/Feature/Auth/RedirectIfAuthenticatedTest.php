<?php

namespace Tests\Feature\Auth;

use App\Domain\Auth\Contracts\TokenBlacklistInterface;
use App\Models\User;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tymon\JWTAuth\Facades\JWTAuth;

class RedirectIfAuthenticatedTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_access_login_page(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
    }

    public function test_authenticated_user_is_redirected_from_login_get(): void
    {
        $user  = User::factory()->create();
        $token = JWTAuth::fromUser($user);

        $response = $this->withCookie('auth_token', $token)->get('/login');

        $response->assertRedirect(route('dashboard'));
    }

    public function test_authenticated_user_is_redirected_from_login_post(): void
    {
        $user  = User::factory()->create();
        $token = JWTAuth::fromUser($user);

        $response = $this->withCookie('auth_token', $token)
            ->post('/login', ['codigo_pessoa' => $user->codigo_pessoa, 'password' => 'password']);

        $response->assertRedirect(route('dashboard'));
    }

    public function test_user_with_expired_token_can_access_login(): void
    {
        // Blacklisted/revoked token should be treated as guest
        $user  = User::factory()->create();
        $token = JWTAuth::fromUser($user);

        $blacklist = $this->mock(TokenBlacklistInterface::class);
        $blacklist->shouldReceive('isRevoked')->with($token)->once()->andReturn(true);

        $response = $this->withCookie('auth_token', $token)->get('/login');

        // Revoked token = guest, should see login page
        $response->assertStatus(200);
    }
}
