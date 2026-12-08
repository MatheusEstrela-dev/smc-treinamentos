<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('unidades_seo', function (Blueprint $table) {
            $table->integer('cod_unidade_seo')->primary();
            $table->string('descricao_seo', 150);
            $table->string('sigla_localizacao', 20);
            $table->foreign('sigla_localizacao')->references('sigla_localizacao')->on('localizacoes')->onDelete('cascade');
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('unidades_seo'); }
};