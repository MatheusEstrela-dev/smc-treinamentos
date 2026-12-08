<?php

use App\Providers\AppServiceProvider;

$providers = [
    AppServiceProvider::class,
    \App\Infrastructure\Auth\Providers\AuthDomainServiceProvider::class,
    \App\Infrastructure\Auth\Providers\GateServiceProvider::class,
];

if (class_exists(\Opcodes\LogViewer\LogViewerServiceProvider::class)) {
    $providers[] = \Opcodes\LogViewer\LogViewerServiceProvider::class;
}

// Dev-only providers — only loaded when the packages are actually installed
if (class_exists(\Laravel\Telescope\TelescopeServiceProvider::class)) {
    $providers[] = \Laravel\Telescope\TelescopeServiceProvider::class;
    $providers[] = \App\Providers\TelescopeServiceProvider::class;
}

if (class_exists(\Fruitcake\LaravelDebugbar\ServiceProvider::class)) {
    $providers[] = \Fruitcake\LaravelDebugbar\ServiceProvider::class;
}

return $providers;
