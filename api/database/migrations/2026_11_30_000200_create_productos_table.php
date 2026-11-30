<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('productos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('categoria_id')->constrained('categorias')->restrictOnDelete();
            // Los textos visibles van en español y en inglés (sitio bilingüe).
            $table->string('nombre');
            $table->string('nombre_en')->nullable();
            $table->string('slug')->unique(); // → /producto/{slug}
            $table->string('proceso')->nullable(); // lavado | natural (se traduce en el frontend)
            $table->string('titular')->nullable();
            $table->string('titular_en')->nullable();
            $table->text('descripcion')->nullable(); // párrafos separados por una línea en blanco
            $table->text('descripcion_en')->nullable();
            $table->string('perfil')->nullable(); // "Lo dulce y clásico"
            $table->string('perfil_en')->nullable();
            $table->string('para_ti_si')->nullable();
            $table->string('para_ti_si_en')->nullable();
            $table->json('notas')->nullable();
            $table->json('notas_en')->nullable();
            // Dinero en enteros. Hoy NO se muestra en el sitio (decisión del dueño):
            // queda listo por si algún día se publican precios.
            $table->unsignedBigInteger('precio_cop')->nullable();
            // Presentaciones en gramos, p. ej. [250]. Aparecen en el selector de pedido.
            $table->json('presentaciones')->nullable();
            $table->boolean('controla_stock')->default(true); // false = servicio, nunca se agota
            $table->unsignedInteger('stock_minimo')->default(3); // umbral de "últimas unidades"
            // Ficha técnica del café
            $table->boolean('es_cafe')->default(false);
            $table->string('finca')->nullable();
            $table->string('productor')->nullable();
            $table->string('region')->nullable();
            $table->unsignedInteger('altitud_msnm')->nullable();
            $table->decimal('puntaje_sca', 4, 2)->nullable();
            // Bolsa completa recortada con fondo transparente (regla de marca).
            $table->string('bolsa')->nullable();
            $table->boolean('es_kit')->default(false);
            // Se muestra con la etiqueta "Próximamente" y botón de aviso, sin pedido.
            $table->boolean('proximamente')->default(false);
            $table->boolean('limitado')->default(false); // etiqueta "Edición limitada"
            $table->boolean('activo')->default(true);
            $table->boolean('destacado')->default(false);
            $table->unsignedInteger('orden')->default(0);
            $table->timestamps();
            $table->index(['activo', 'orden']);
        });

        // Un producto puede aparecer en varias secciones, con su orden en cada una.
        Schema::create('categoria_producto', function (Blueprint $table) {
            $table->id();
            $table->foreignId('categoria_id')->constrained('categorias')->cascadeOnDelete();
            $table->foreignId('producto_id')->constrained('productos')->cascadeOnDelete();
            $table->unsignedInteger('orden')->default(0);
            $table->unique(['categoria_id', 'producto_id']);
        });

        // Galería unificada: el medio con menor orden es la portada.
        Schema::create('producto_medios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('producto_id')->constrained('productos')->cascadeOnDelete();
            $table->string('tipo')->default('imagen'); // imagen | video
            $table->string('ruta'); // relativa al disco public
            $table->string('poster')->nullable();
            $table->string('alt')->nullable();
            $table->string('alt_en')->nullable();
            $table->unsignedInteger('orden')->default(0);
            $table->timestamps();
            $table->index(['producto_id', 'orden']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('producto_medios');
        Schema::dropIfExists('categoria_producto');
        Schema::dropIfExists('productos');
    }
};
