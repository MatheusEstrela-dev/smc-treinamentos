<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('estabelecimentos', function (Blueprint $table) {
            $table->string('cod_estabelecimento', 20)->primary();
            $table->string('nome_estabelecimento', 150);
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('estabelecimentos'); }
};