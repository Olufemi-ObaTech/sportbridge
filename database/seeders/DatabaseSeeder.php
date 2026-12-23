<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Order matters: AdminSeeder first (idempotent updateOrCreate on a
        // fixed email), then DemoCredentialsSeeder's fixed-email role
        // accounts (including the football demo player), then DemoSeeder's
        // bulk Faker data. Predictable logins are created before bulk demo
        // rows so nothing random can ever displace them, and DemoSeeder's
        // random players/watchlists never depend on the fixed demo player.
        // Re-seeding without wiping will append duplicate bulk demo rows
        // (fixed-email credential accounts stay single), which is why the
        // documented local workflow is `php artisan db:fresh-all --seed`.
        //
        // Basketball bulk demo seeding is deferred by user decision: to
        // re-enable it later, add BasketballDemoSeeder::class to the list
        // below and re-run `php artisan db:fresh-all --seed`.
        $this->call([
            AdminSeeder::class,
            DemoCredentialsSeeder::class,
            DemoSeeder::class,
        ]);
    }
}
