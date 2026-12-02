<?php

namespace App\Models;

use App\Models\Concerns\SlugUnico;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Producto extends Model
{
    use SlugUnico;

    protected $fillable = [
        'categoria_id', 'nombre', 'nombre_en', 'slug', 'proceso', 'titular', 'titular_en',
        'descripcion', 'descripcion_en', 'perfil', 'perfil_en', 'para_ti_si', 'para_ti_si_en',
        'notas', 'notas_en', 'precio_cop', 'presentaciones', 'controla_stock', 'stock_minimo',
        'es_cafe', 'finca', 'productor', 'region', 'altitud_msnm', 'puntaje_sca', 'bolsa',
        'es_kit', 'proximamente', 'limitado', 'activo', 'destacado', 'orden',
    ];

    protected $casts = [
        'notas' => 'array',
        'notas_en' => 'array',
        'presentaciones' => 'array',
        'controla_stock' => 'boolean',
        'es_cafe' => 'boolean',
        'es_kit' => 'boolean',
        'proximamente' => 'boolean',
        'limitado' => 'boolean',
        'activo' => 'boolean',
        'destacado' => 'boolean',
        'precio_cop' => 'integer',
        'stock_minimo' => 'integer',
        'altitud_msnm' => 'integer',
        'orden' => 'integer',
    ];

    /** Categoría "casa" (la principal). */
    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class);
    }

    /** Todas las secciones donde aparece. */
    public function categorias(): BelongsToMany
    {
        return $this->belongsToMany(Categoria::class)->withPivot('orden');
    }

    public function medios(): HasMany
    {
        return $this->hasMany(ProductoMedio::class)->orderBy('orden');
    }

    public function sedes(): BelongsToMany
    {
        return $this->belongsToMany(Sede::class)->withPivot('stock')->withTimestamps();
    }

    /** Suma del stock en todas las sedes (requiere la relación sedes cargada o hace la consulta). */
    public function stockTotal(): int
    {
        return (int) ($this->relationLoaded('sedes')
            ? $this->sedes->sum('pivot.stock')
            : $this->sedes()->sum('producto_sede.stock'));
    }

    /**
     * Disponibilidad pública: NUNCA la cifra, solo estados.
     *
     * @return array{agotado: bool, por_acabarse: bool}
     */
    public function disponibilidad(): array
    {
        if (! $this->controla_stock || $this->proximamente) {
            return ['agotado' => false, 'por_acabarse' => false];
        }
        $total = $this->stockTotal();

        return ['agotado' => $total <= 0, 'por_acabarse' => $total > 0 && $total <= $this->stock_minimo];
    }
}
