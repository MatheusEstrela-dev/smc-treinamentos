<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('cod_pessoa')->unique(); 
            $table->string('name');
            $table->string('email')->unique();
            $table->enum('perfil', ['admin', 'gestor', 'colaborador'])->default('colaborador');
            $table->string('password');
            $table->string('situacao')->default('NORMAL');
            
            // Novos campos do seu SQL original:
            $table->integer('cod_unidade_seo')->nullable();
            $table->unsignedBigInteger('id_cargo')->nullable();

            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        // Chaves Estrangeiras (rodar separadamente ou garantir que as tabelas existam)
        // Como o Laravel roda users primeiro, criamos os campos e depois vinculamos no final das migrations.

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }
    public function down(): void {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};