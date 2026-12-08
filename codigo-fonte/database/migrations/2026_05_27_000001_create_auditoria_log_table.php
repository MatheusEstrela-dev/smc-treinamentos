<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auditoria_log', function (Blueprint $table) {
            $table->uuid('id')->primary();

            // Quem fez a ação (snapshot — preserva histórico mesmo após deleção do usuário)
            $table->unsignedBigInteger('user_id')->nullable()->index();
            $table->string('user_nome', 255)->nullable();
            $table->string('user_cpf', 20)->nullable();

            // Contexto organizacional
            $table->unsignedBigInteger('empresa_id')->nullable()->index();

            // O que aconteceu
            $table->string('event', 50)->index();          // INSERT | UPDATE | DELETE | LOGIN | LOGOUT | LOGIN_FAILED
            $table->string('descricao', 500)->nullable();  // legível para humanos

            // Qual entidade
            $table->string('auditable_type', 255)->nullable();
            $table->string('auditable_id', 100)->nullable();

            // Antes e depois (JSONB para query eficiente)
            $table->jsonb('old_values')->nullable();
            $table->jsonb('new_values')->nullable();

            // Contexto da requisição
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();

            // Imutável — só created_at
            $table->timestamp('created_at')->useCurrent()->index();

            // Índice composto para consultas por entidade
            $table->index(['auditable_type', 'auditable_id'], 'audit_polymorphic_idx');
            // Índice para relatórios por período + empresa
            $table->index(['empresa_id', 'created_at'], 'audit_empresa_period_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auditoria_log');
    }
};
