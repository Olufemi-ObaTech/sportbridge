<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * The home route now redirects to the React frontend (sportbridge.online in
     * production, 127.0.0.1:5173 locally). Assert the redirect instead of 200.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        // Home redirects to the React SPA — 302 is correct post-migration.
        $response->assertRedirect();
    }
}
