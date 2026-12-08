<?php

use App\Modules\Treinamento\Controllers\LancamentoCsvImportController;
use App\Modules\Treinamento\Controllers\LancamentoController;
use Illuminate\Support\Facades\Route;

// 1. CSV import e rotas especiais ANTES do resource para evitar que {lancamento}
//    capture 'csv-import' como parâmetro wildcard
Route::middleware(['auth.jwt', 'role:admin|gestor'])->group(function () {
    Route::post('/lancamentos/csv-import', [LancamentoCsvImportController::class, 'store'])
        ->name('lancamentos.csv-import.store');
    Route::get('/lancamentos/csv-import', [LancamentoCsvImportController::class, 'index'])
        ->name('lancamentos.csv-import.index');

    Route::post('lancamentos/{lancamento}/aprovar',  [LancamentoController::class, 'aprovar'])->name('lancamentos.aprovar');
    Route::post('lancamentos/{lancamento}/rejeitar', [LancamentoController::class, 'rejeitar'])->name('lancamentos.rejeitar');
});

// 2. Resource liberado para TODOS os usuários logados (Funcionário, Gestor e Admin)
//    O próprio Controller garante que o funcionário só veja os registros dele
Route::middleware(['auth.jwt'])->group(function () {
    Route::get('/lancamentos/buscar-funcionario', [LancamentoController::class, 'buscarFuncionario'])
        ->name('lancamentos.buscar-funcionario');

    Route::resource('lancamentos', LancamentoController::class)
        ->except(['create', 'edit', 'show']);
});
