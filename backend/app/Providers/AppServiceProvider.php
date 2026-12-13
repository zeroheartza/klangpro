<?php

namespace App\Providers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // ช่วยจับ N+1 query ตอน dev
        Model::preventLazyLoading(! $this->app->isProduction());

        // role "admin" ผ่านทุก Gate / permission
        Gate::before(fn ($user) => $user->hasRole('admin') ? true : null);
    }
}
