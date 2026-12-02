<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categorias', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('nombre_en')->nullable();
            $table->string('slug')->unique(); // ancla #slug en la portada
            $table->text('descripcion')->nullable();
            $table->text('descripcion_en')->nullable();
            // Cómo se dibuja en la portada: grid | carrusel | proximamente
            $table->string('modo_vitrina')->default('grid');
            $table->foreignId('padre_id')->nullable()->constrained('categorias')->nullOnDelete();
            $table->unsignedInteger('orden')->default(0);
            $table->boolean('activa')->default(true);
            $table->timestamps();
            $table->index(['activa', 'orden']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('categorias');
    }
};
