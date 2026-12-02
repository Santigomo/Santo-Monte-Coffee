<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sedes', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('slug')->unique();
            $table->string('direccion')->nullable();
            $table->string('ciudad')->nullable();
            $table->string('barrio')->nullable();
            $table->string('telefono')->nullable();
            $table->string('whatsapp')->nullable();
            $table->string('horario')->nullable();
            $table->boolean('principal')->default(false);
            $table->boolean('activa')->default(true);
            $table->unsignedInteger('orden')->default(0);
            $table->timestamps();
        });

        // El inventario real. El stock total es la suma de las filas del producto.
        Schema::create('producto_sede', function (Blueprint $table) {
            $table->id();
            $table->foreignId('producto_id')->constrained('productos')->cascadeOnDelete();
            $table->foreignId('sede_id')->constrained('sedes')->cascadeOnDelete();
            $table->unsignedInteger('stock')->default(0);
            $table->timestamps();
            $table->unique(['producto_id', 'sede_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('producto_sede');
        Schema::dropIfExists('sedes');
    }
};
