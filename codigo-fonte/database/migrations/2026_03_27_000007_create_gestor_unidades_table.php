<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('gestor_unidades_seo', function (Blueprint $table) {
            $table->id();
            $table->string('cod_pessoa_gestor');
            $table->integer('cod_unidade_seo');
            
            $table->foreign('cod_pessoa_gestor')->references('cod_pessoa')->on('users')->onDelete('cascade');
            $table->foreign('cod_unidade_seo')->references('cod_unidade_seo')->on('unidades_seo')->onDelete('cascade');
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('gestor_unidades_seo'); }
};