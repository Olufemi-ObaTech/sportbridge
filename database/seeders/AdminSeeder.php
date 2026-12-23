<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $admin = config('app.admin');
        $email = $admin['email'];

        // Look up by email first; fall back to the super_admin role so a
        // direct-DB email change doesn't cause a duplicate-username insert.
        $existing = User::where('email', $email)->first()
            ?? User::where('role', User::ROLE_SUPER_ADMIN)->first();

        if ($existing) {
            $existing->update([
                'name'               => $admin['name'],
                'email'              => $email,
                'username'           => Str::slug($admin['name']),
                'password'           => $admin['password'],
                'role'               => User::ROLE_SUPER_ADMIN,
                'status'             => User::STATUS_ACTIVE,
                'email_verified_at'  => now(),
            ]);
        } else {
            User::create([
                'name'               => $admin['name'],
                'email'              => $email,
                'username'           => Str::slug($admin['name']),
                'password'           => $admin['password'],
                'role'               => User::ROLE_SUPER_ADMIN,
                'status'             => User::STATUS_ACTIVE,
                'email_verified_at'  => now(),
            ]);
        }

        if ($this->command) {
            $this->command->info("Super admin ready: {$email}");
        }
    }
}
