<?php

use App\Modules\Dashboard\Controllers\DashboardController;
use App\Modules\Treinamento\Controllers\HistoricoController;
use App\Modules\Treinamento\Controllers\CategoriaController;
use App\Modules\Usuarios\Controllers\UsuarioController;
use App\Modules\Usuarios\Controllers\UsuarioCsvImportController;
use App\Presentation\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ─── Public routes ────────────────────────────────────────────────────────────

Route::get('/', fn () => redirect()->route('login'));
Route::middleware('guest.jwt')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:login')
        ->name('login.attempt');
});

Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->name('password.email');
Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->name('password.update');


// ─── Protected routes (JWT cookie guard) ──────────────────────────────────────

// 1. Grupo para QUALQUER usuário logado (Funcionário, Gestor, Admin)
Route::middleware('auth.jwt')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::get('/historico', [HistoricoController::class, 'index'])->name('historico.index');
    Route::get('/historico/exportar', [HistoricoController::class, 'exportar'])->name('historico.exportar');
    Route::patch('/historico/lancamentos/{lancamento}/status', [HistoricoController::class, 'atualizarStatus'])
        ->middleware('role:gestor|admin')
        ->name('historico.lancamentos.status');
    Route::delete('/historico/lancamentos/{lancamento}', [HistoricoController::class, 'destruirLancamento'])
        ->middleware('role:gestor|admin')
        ->name('historico.lancamentos.destroy');
    Route::put('/historico/lancamentos/{lancamento}', [HistoricoController::class, 'editarLancamento'])
        ->middleware('role:admin')
        ->name('historico.lancamentos.update');

    Route::get('/home', function (Request $request) {
        $user = $request->user();

        if ($user?->hasRole('admin')) {
            return redirect()->route('dashboard');
        }

        if ($user?->hasRole('gestor')) {
            return redirect()->route('dashboard.gestor');
        }

        return redirect()->route('lancamentos.index');
    })->name('home');
});

// 2. Grupo EXCLUSIVO para Gestores (e Admin)
Route::middleware(['auth.jwt', 'role:gestor|admin'])->group(function () {
    Route::get('/dashboard/gestor', [DashboardController::class, 'gestor'])->name('dashboard.gestor');
});

// 3. Grupo EXCLUSIVO para Administradores
Route::middleware(['auth.jwt', 'role:admin'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    // CSV Import deve vir antes de Route::resource para evitar conflito com /usuarios/{usuario}
    Route::post('/usuarios/csv-import', [UsuarioCsvImportController::class, 'store'])
        ->name('usuarios.csv-import.store');
    Route::get('/usuarios/csv-import', [UsuarioCsvImportController::class, 'index'])
        ->name('usuarios.csv-import.index');
    Route::delete('/usuarios/bulk-destroy', [UsuarioController::class, 'destroyBulk'])
        ->name('usuarios.bulk-destroy');

    Route::resource('usuarios', UsuarioController::class);

    Route::get('/categorias', [CategoriaController::class, 'index'])->name('categorias.index');
    Route::post('/categorias', [CategoriaController::class, 'store'])->name('categorias.store');
    Route::patch('/categorias/{categoria}', [CategoriaController::class, 'update'])->name('categorias.update');
    Route::delete('/categorias/{categoria}', [CategoriaController::class, 'destroy'])->name('categorias.destroy');
    Route::post('/categorias/{categoria}/subcategorias', [CategoriaController::class, 'storeSubcategoria'])->name('categorias.subcategorias.store');
    Route::patch('/subcategorias/{subcategoria}', [CategoriaController::class, 'updateSubcategoria'])->name('subcategorias.update');
    Route::delete('/subcategorias/{subcategoria}', [CategoriaController::class, 'destroySubcategoria'])->name('subcategorias.destroy');
});


// ─── MÓDULOS DE NEGÓCIO ──────────────────────────────────────

// Módulo: Treinamento / Lancamentos
require __DIR__ . '/treinamentos.php';

// Módulo: Organizacao
require __DIR__ . '/organizacao.php';

// Módulo: Auditoria
require __DIR__ . '/auditoria.php';
