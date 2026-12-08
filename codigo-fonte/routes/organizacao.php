<?php

use App\Modules\Gestores\Controllers\GestorController;
use App\Modules\Organizacao\Controllers\EmpresaController;
use App\Modules\Organizacao\Controllers\UnidadeSeoController;
use App\Modules\Organizacao\Controllers\LocalizacaoController;
use App\Modules\Organizacao\Controllers\PerfilController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth.jwt', 'can:config.manage'])->group(function () {
    Route::resource('empresas', EmpresaController::class);
    Route::resource('localizacoes', LocalizacaoController::class);
    Route::resource('perfis', PerfilController::class);
    Route::resource('gestores', GestorController::class)->except(['show']);
});

Route::middleware(['auth.jwt', 'can:unidades.viewAny'])->group(function () {
    Route::resource('unidades-seo', UnidadeSeoController::class)->names('unidades-seo')->only(['index', 'show']);
});

Route::middleware(['auth.jwt', 'can:config.manage'])->group(function () {
    Route::resource('unidades-seo', UnidadeSeoController::class)->names('unidades-seo')->only(['create', 'store', 'edit', 'update', 'destroy']);
});
