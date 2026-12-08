<?php

use App\Http\Controllers\DashboardController;

Route::prefix('store')->middleware(['auth', 'verified', 'check:store'])
    ->name('store.')->group(function () {
        Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // Secure profit dashboard: same page, margins included, behind
        // the 4-digit profit PIN (30-minute session grant).
        Route::get('dashboard/profits', [DashboardController::class, 'profits'])->name('dashboard.profits');
        Route::post('dashboard/profits/unlock', [DashboardController::class, 'unlock'])
            ->middleware('throttle:5,1')
            ->name('dashboard.profits.unlock');
        Route::post('dashboard/profits/lock', [DashboardController::class, 'lock'])->name('dashboard.profits.lock');
    });
