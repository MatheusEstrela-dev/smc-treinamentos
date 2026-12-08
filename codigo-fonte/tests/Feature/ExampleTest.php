<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_renders_login_at_root(): void
    {
        $response = $this->get('/');

        $response->assertRedirect(route('login'));
    }


}
