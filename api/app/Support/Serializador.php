<?php

namespace App\Support;

use App\Models\Aviso;
use App\Models\Categoria;
use App\Models\Producto;
use App\Models\ProductoMedio;
use Illuminate\Support\Facades\Storage;

/**
 * Arma las respuestas JSON públicas. Un solo lugar decide qué campos salen:
 * aquí nunca aparece el stock en cifras ni el precio (hoy no se publica).
 */
class Serializador
{
    public static function url(?string $ruta): ?string
    {
        return $ruta ? Storage::disk('public')->url($ruta) : null;
    }

    public static function categoria(Categoria $c, bool $conProductos = true): array
    {
        $datos = [
            'id' => $c->id,
            'nombre' => $c->nombre,
            'nombre_en' => $c->nombre_en,
            'slug' => $c->slug,
            'descripcion' => $c->descripcion,
            'descripcion_en' => $c->descripcion_en,
            'modo_vitrina' => $c->modo_vitrina,
        ];
        if ($conProductos) {
            $datos['productos'] = $c->productos->where('activo', true)->values()->map(fn (Producto $p) => self::producto($p))->all();
        }

        return $datos;
    }

    public static function producto(Producto $p, bool $detalle = false): array
    {
        $datos = [
            'id' => $p->id,
            'slug' => $p->slug,
            'nombre' => $p->nombre,
            'nombre_en' => $p->nombre_en,
            'proceso' => $p->proceso,
            'perfil' => $p->perfil,
            'perfil_en' => $p->perfil_en,
            'para_ti_si' => $p->para_ti_si,
            'para_ti_si_en' => $p->para_ti_si_en,
            'notas' => $p->notas ?? [],
            'notas_en' => $p->notas_en ?? [],
            'presentaciones' => $p->presentaciones ?: [250],
            'es_cafe' => $p->es_cafe,
            'es_kit' => $p->es_kit,
            'proximamente' => $p->proximamente,
            'limitado' => $p->limitado,
            'destacado' => $p->destacado,
            'bolsa' => self::url($p->bolsa),
            'portada' => self::medio($p->medios->first()),
            ...$p->disponibilidad(),
        ];

        if ($detalle) {
            $datos += [
                'titular' => $p->titular,
                'titular_en' => $p->titular_en,
                'descripcion' => $p->descripcion,
                'descripcion_en' => $p->descripcion_en,
                'finca' => $p->finca,
                'productor' => $p->productor,
                'region' => $p->region,
                'altitud_msnm' => $p->altitud_msnm,
                'puntaje_sca' => $p->puntaje_sca !== null ? (float) $p->puntaje_sca : null,
                'medios' => $p->medios->map(fn ($m) => self::medio($m))->all(),
                'categoria' => $p->categoria ? self::categoria($p->categoria, false) : null,
                'actualizado' => $p->updated_at?->toIso8601String(),
            ];
        }

        return $datos;
    }

    public static function medio(?ProductoMedio $m): ?array
    {
        if (! $m) {
            return null;
        }

        return [
            'id' => $m->id,
            'tipo' => $m->tipo,
            'url' => self::url($m->ruta),
            'poster' => self::url($m->poster),
            'alt' => $m->alt,
            'alt_en' => $m->alt_en,
        ];
    }

    public static function aviso(?Aviso $a): ?array
    {
        return $a ? $a->only(['id', 'etiqueta', 'texto', 'texto_en', 'cta_texto', 'cta_texto_en', 'cta_url']) : null;
    }
}
