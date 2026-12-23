<?php

namespace App\Http\Controllers;

use App\Models\AcademyProfile;
use App\Models\Player;
use Illuminate\Http\Request;

class PublicProfileController extends Controller
{
    public function academy(AcademyProfile $academy)
    {
        // Production: public profiles live on the React frontend (Vercel).
        // Local dev: send visitors to the local Vite dev server instead.
        return redirect()->away(app()->environment('production')
            ? 'https://sportbridge.online'
            : 'http://127.0.0.1:5173');
    }

    public function agent(string $username)
    {
        return redirect()->away(app()->environment('production')
            ? 'https://sportbridge.online'
            : 'http://127.0.0.1:5173');
    }

    public function coach(string $username)
    {
        return redirect()->away(app()->environment('production')
            ? 'https://sportbridge.online'
            : 'http://127.0.0.1:5173');
    }

    public function player(Request $request, Player $player)
    {
        return redirect()->away(app()->environment('production')
            ? 'https://sportbridge.online'
            : 'http://127.0.0.1:5173');
    }

    // No longer needed — public profiles are served by React frontend
    protected function mediaPostsFor(int $userId) { return collect(); }
}
