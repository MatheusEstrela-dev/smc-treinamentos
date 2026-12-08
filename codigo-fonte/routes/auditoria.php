<?php

use App\Modules\Auditoria\Controllers\AuditoriaLogController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth.jwt', 'can:auditoria.view'])->group(function () {
    Route::get('auditoria', [AuditoriaLogController::class, 'index'])->name('auditoria.index');
    Route::get('auditoria/{id}', [AuditoriaLogController::class, 'show'])->name('auditoria.show');
});
