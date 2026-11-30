<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

/**
 * Genera el slug desde el nombre al crear y le agrega -2, -3… si ya existe.
 * El slug no cambia al renombrar: así no se rompen enlaces ya compartidos.
 */
trait SlugUnico
{
    public static function bootSlugUnico(): void
    {
        static::creating(function ($modelo) {
            if (empty($modelo->slug)) {
                $modelo->slug = static::slugDisponible($modelo->nombre);
            }
        });
    }

    public static function slugDisponible(string $texto, ?int $ignorarId = null): string
    {
        $base = Str::slug($texto) ?: 'item';
        $slug = $base;
        $n = 2;
        while (static::where('slug', $slug)->when($ignorarId, fn ($q) => $q->where('id', '!=', $ignorarId))->exists()) {
            $slug = "{$base}-{$n}";
            $n++;
        }

        return $slug;
    }
}
