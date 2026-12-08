<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('localizacoes', function (Blueprint $table) {
            $table->string('sigla_localizacao', 20)->primary();
            $table->string('cod_estabelecimento', 20);
            $table->foreign('cod_estabelecimento')->references('cod_estabelecimento')->on('estabelecimentos')->onDelete('cascade');
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('localizacoes'); }
};