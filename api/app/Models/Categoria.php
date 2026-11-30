<?php

namespace App\Models;

use App\Models\Concerns\SlugUnico;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Categoria extends Model
{
    use SlugUnico;

    protected $fillable = ['nombre', 'nombre_en', 'slug', 'descripcion', 'descripcion_en', 'modo_vitrina', 'padre_id', 'orden', 'activa'];

    protected $casts = ['activa' => 'boolean', 'orden' => 'integer'];

    public function padre(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'padre_id');
    }

    public function hijas(): HasMany
    {
        return $this->hasMany(Categoria::class, 'padre_id')->orderBy('orden');
    }

    /** Productos de la sección, en el orden propio de esa sección (pivote). */
    public function productos(): BelongsToMany
    {
        return $this->belongsToMany(Producto::class)->withPivot('orden')->orderByPivot('orden');
    }
}
