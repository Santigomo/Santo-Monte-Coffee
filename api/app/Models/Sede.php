<?php

namespace App\Models;

use App\Models\Concerns\SlugUnico;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Sede extends Model
{
    use SlugUnico;

    protected $fillable = ['nombre', 'slug', 'direccion', 'ciudad', 'barrio', 'telefono', 'whatsapp', 'horario', 'principal', 'activa', 'orden'];

    protected $casts = ['principal' => 'boolean', 'activa' => 'boolean', 'orden' => 'integer'];

    public function productos(): BelongsToMany
    {
        return $this->belongsToMany(Producto::class)->withPivot('stock')->withTimestamps();
    }
}
