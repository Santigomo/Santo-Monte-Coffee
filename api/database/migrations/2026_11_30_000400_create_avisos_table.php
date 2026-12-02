<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Banda superior de anuncios, editable desde el panel.
        Schema::create('avisos', function (Blueprint $table) {
            $table->id();
            $table->string('etiqueta')->nullable();
            $table->string('texto');
            $table->string('texto_en')->nullable();
            $table->string('cta_texto')->nullable();
            $table->string('cta_texto_en')->nullable();
            $table->string('cta_url')->nullable();
            $table->boolean('activo')->default(false);
            $table->unsignedInteger('orden')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('avisos');
    }
};
