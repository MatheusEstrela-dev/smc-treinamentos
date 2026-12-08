<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('lancamentos')) {
            return;
        }
        
        Schema::create('lancamentos', function (Blueprint $table) {
            $table->id(); 
            $table->string('cod_pessoa', 50); 
            $table->foreignId('usuario_id')->constrained('users')->cascadeOnDelete(); 
            $table->foreignId('id_subcategoria')->constrained('subcategorias'); 
            $table->decimal('carga_horaria', 5, 2);
            $table->string('tipo', 50);
            $table->string('status', 20)->default('PENDENTE');
            $table->timestamp('data_realizacao');
            $table->text('url_certificado')->nullable();
            $table->text('observacao')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lancamentos');
    }
};