<?php

namespace Tests\Feature\Auth;

use App\Domain\Auth\Contracts\TokenBlacklistInterface;
use App\Models\User;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tymon\JWTAuth\Facades\JWTAuth;

class JWTFromCookieTest extends TestCase
{
    use RefreshDatabase;

    public function test_request_without_cookie_is_redirected_to_login(): void
    {
        $response = $this->get('/dashboard');

        $response->assertRedirect(route('login'));
    }

    public function test_request_without_cookie_returns_401_for_json(): void
    {
        $response = $this->getJson('/dashboard');

        $response->assertStatus(401)
            ->assertJson(['message' => 'Não autenticado.']);
    }

    public function test_request_with_valid_token_passes_through(): void
    {
        $user  = User::factory()->create();
        $token = JWTAuth::fromUser($user);

        $response = $this->withCookie('auth_token', $token)
            ->get('/dashboard');

        $response->assertStatus(200);
    }

    public function test_request_with_blacklisted_token_is_rejected(): void
    {
        $user  = User::factory()->create();
        $token = JWTAuth::fromUser($user);

        // Mock the blacklist so it reports the token as revoked
        $blacklist = $this->mock(TokenBlacklistInterface::class);
        $blacklist->shouldReceive('isRevoked')
            ->with($token)
            ->once()
            ->andReturn(true);

        $response = $this->withCookie('auth_token', $token)
            ->get('/dashboard');

        $response->assertRedirect(route('login'));
        $response->assertCookieExpired('auth_token');
    }

    public function test_stale_cookie_is_cleared_on_unauthenticated_redirect(): void
    {
        $response = $this->withCookie('auth_token', 'invalid.token.here')
            ->get('/dashboard');

        $response->assertRedirect(route('login'));
        $response->assertCookieExpired('auth_token');
    }
}
