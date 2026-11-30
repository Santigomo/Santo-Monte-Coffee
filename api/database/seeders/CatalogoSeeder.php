<?php

namespace Database\Seeders;

use App\Models\Aviso;
use App\Models\Categoria;
use App\Models\Producto;
use App\Models\Sede;
use App\Support\ImageOptimizer;
use Illuminate\Database\Seeder;

/**
 * Siembra el catálogo real del Lote 1 (5 cafés y 2 kits "próximamente"),
 * copiando y optimizando las fotos desde assets/ de la raíz del repositorio.
 * Con `php artisan migrate --seed` el proyecto arranca con contenido.
 */
class CatalogoSeeder extends Seeder
{
    public function run(): void
    {
        $datos = json_decode((string) file_get_contents(__DIR__.'/datos/catalogo.json'), true);
        $assets = base_path('../assets');

        $sede = Sede::firstOrCreate(['slug' => 'principal'], [
            'nombre' => 'Bodega principal', 'ciudad' => 'Bogotá', 'principal' => true, 'activa' => true,
        ]);

        $cafes = Categoria::firstOrCreate(['slug' => 'cafes'], [
            'nombre' => 'Cafés del lote', 'nombre_en' => 'Coffees from the lot',
            'descripcion' => 'Un mismo monte. Distintas formas de mirarlo.',
            'descripcion_en' => 'One mountain. Different ways of seeing it.',
            'modo_vitrina' => 'grid', 'orden' => 0,
        ]);
        $metodos = Categoria::firstOrCreate(['slug' => 'metodos'], [
            'nombre' => 'Métodos de preparación', 'nombre_en' => 'Brewing methods',
            'descripcion' => 'Kits para preparar en casa como en nuestras bitácoras.',
            'descripcion_en' => 'Kits to brew at home like in our logbooks.',
            'modo_vitrina' => 'proximamente', 'orden' => 1,
        ]);

        foreach ($datos['cafes'] as $i => $c) {
            $producto = Producto::updateOrCreate(['slug' => $c['slug']], [
                ...collect($c)->only(['nombre', 'nombre_en', 'proceso', 'titular', 'titular_en', 'descripcion', 'descripcion_en',
                    'perfil', 'perfil_en', 'para_ti_si', 'para_ti_si_en', 'notas', 'notas_en', 'presentaciones', 'limitado'])->all(),
                ...$datos['lote'],
                'categoria_id' => $cafes->id,
                'es_cafe' => true,
                'controla_stock' => true,
                'activo' => true,
                'orden' => $i,
            ]);
            $this->imagenes($producto, $c, $assets, 'bolsa');
            $producto->categorias()->syncWithoutDetaching([$cafes->id => ['orden' => $i]]);
            $producto->sedes()->syncWithoutDetaching([$sede->id => ['stock' => 20]]);
        }

        foreach ($datos['kits'] as $i => $k) {
            $producto = Producto::updateOrCreate(['slug' => $k['slug']], [
                ...collect($k)->only(['nombre', 'nombre_en', 'perfil', 'perfil_en', 'descripcion', 'descripcion_en'])->all(),
                'categoria_id' => $metodos->id,
                'es_kit' => true,
                'proximamente' => true, // aún no se venden: botón de aviso, sin pedido
                'controla_stock' => false,
                'activo' => true,
                'orden' => $k['orden'] ?? $i,
            ]);
            $this->imagenes($producto, $k, $assets);
            $producto->categorias()->syncWithoutDetaching([$metodos->id => ['orden' => $i]]);
        }

        Aviso::firstOrCreate([], [
            'etiqueta' => 'Lote 1', 'texto' => 'Cinco cafés de Finca Anaya, Pitalito.', 'texto_en' => 'Five coffees from Finca Anaya, Pitalito.',
            'activo' => false,
        ]);
    }

    /** Solo siembra fotos si el producto aún no tiene: correr el seeder dos veces no duplica. */
    private function imagenes(Producto $producto, array $datos, string $assets, ?string $campoBolsa = null): void
    {
        if ($campoBolsa && empty($producto->bolsa) && ! empty($datos['bolsa'])) {
            $producto->update(['bolsa' => ImageOptimizer::guardar("{$assets}/{$datos['bolsa']}", 'productos', 1400)]);
        }
        if ($producto->medios()->exists()) {
            return;
        }
        foreach ($datos['fotos'] ?? [] as $orden => $foto) {
            $producto->medios()->create([
                'tipo' => 'imagen',
                'ruta' => ImageOptimizer::guardar("{$assets}/{$foto}", 'productos'),
                'alt' => $datos['alt'] ?? null,
                'alt_en' => $datos['alt_en'] ?? null,
                'orden' => $orden,
            ]);
        }
    }
}
