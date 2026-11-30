<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ProductoMedio extends Model
{
    protected $table = 'producto_medios';

    protected $fillable = ['producto_id', 'tipo', 'ruta', 'poster', 'alt', 'alt_en', 'orden'];

    protected $casts = ['orden' => 'integer'];

    public function producto(): BelongsTo
    {
        return $this->belongsTo(Producto::class);
    }

    protected static function booted(): void
    {
        // Al borrar el registro se borra también el archivo (y su póster):
        // si no, el disco se llena de huérfanos que nadie puede ver.
        static::deleting(function (ProductoMedio $medio) {
            Storage::disk('public')->delete(array_filter([$medio->ruta, $medio->poster]));
        });
    }
}
