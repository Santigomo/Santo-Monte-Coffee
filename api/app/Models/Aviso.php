<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Aviso extends Model
{
    protected $fillable = ['etiqueta', 'texto', 'texto_en', 'cta_texto', 'cta_texto_en', 'cta_url', 'activo', 'orden'];

    protected $casts = ['activo' => 'boolean', 'orden' => 'integer'];
}
