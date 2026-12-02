<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // El panel lo usa una sola persona: 120 por minuto sobra y frena abusos.
        RateLimiter::for('admin-api', fn (Request $r) => Limit::perMinute(120)->by($r->ip()));
    }
}
