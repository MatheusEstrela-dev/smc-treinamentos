<?php

use Illuminate\Support\Facades\Route;

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth.jwt', 'role:admin'])
    ->group(function () {

        Route::get('logs', '\Rap2hpoutre\LaravelLogViewer\LogViewerController@index')
            ->name('logs.index');

        Route::get('health-dashboard', function () {
            return view('health-dashboard');
        })->name('health.dashboard');

    });
