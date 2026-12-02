<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Producto;
use App\Models\Sede;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogoTest extends TestCase
{
    use RefreshDatabase;

    private function cafe(int $stock = 10, array $extra = []): Producto
    {
        $categoria = Categoria::firstOrCreate(['slug' => 'cafes'], ['nombre' => 'Cafés']);
        $sede = Sede::firstOrCreate(['slug' => 'principal'], ['nombre' => 'Principal']);
        $p = Producto::create(['categoria_id' => $categoria->id, 'nombre' => 'Caturra', 'proceso' => 'lavado', 'precio_cop' => 35000, ...$extra]);
        $p->categorias()->attach($categoria->id);
        $p->sedes()->attach($sede->id, ['stock' => $stock]);

        return $p;
    }

    public function test_el_catalogo_publico_no_muestra_stock_ni_precio(): void
    {
        $this->cafe(10);
        $r = $this->getJson('/api/catalogo')->assertOk();
        $producto = $r->json('0.productos.0');
        $this->assertSame('caturra', $producto['slug']);
        $this->assertArrayNotHasKey('stock', $producto);
        $this->assertArrayNotHasKey('precio_cop', $producto);
        $this->assertFalse($producto['agotado']);
    }

    public function test_disponibilidad_por_acabarse_y_agotado(): void
    {
        $this->cafe(2);
        $this->getJson('/api/catalogo/productos/caturra')->assertOk()->assertJson(['por_acabarse' => true, 'agotado' => false]);
        Producto::first()->sedes()->updateExistingPivot(Sede::first()->id, ['stock' => 0]);
        $this->getJson('/api/catalogo/stock')->assertOk()->assertJson([Producto::first()->id => false]);
    }

    public function test_un_producto_inactivo_da_404(): void
    {
        $this->cafe(5, ['activo' => false]);
        $this->getJson('/api/catalogo/productos/caturra')->assertNotFound();
    }

    public function test_el_slug_es_unico(): void
    {
        $this->cafe();
        $this->assertSame('caturra-2', $this->cafe()->slug);
    }

    public function test_el_panel_exige_token(): void
    {
        config(['tienda.admin_token' => 'secreto-de-prueba']);
        $this->getJson('/api/admin/productos')->assertUnauthorized();
        $this->withToken('otro')->getJson('/api/admin/productos')->assertUnauthorized();
        $this->withToken('secreto-de-prueba')->getJson('/api/admin/productos')->assertOk();
    }

    public function test_el_panel_actualiza_stock_y_crea_productos(): void
    {
        config(['tienda.admin_token' => 't']);
        $p = $this->cafe(10);
        $sede = Sede::first();
        $this->withToken('t')->patchJson("/api/admin/productos/{$p->id}/stock", ['stock' => [$sede->id => 0]])
            ->assertOk()->assertJson(['stock_total' => 0, 'agotado' => true]);

        $this->withToken('t')->postJson('/api/admin/productos', [
            'categoria_id' => $p->categoria_id, 'nombre' => 'Geisha', 'notas' => 'Jazmín, Bergamota',
        ])->assertCreated()->assertJson(['slug' => 'geisha', 'notas' => ['Jazmín', 'Bergamota']]);
    }

    public function test_reordenar_cambia_el_orden_publico(): void
    {
        config(['tienda.admin_token' => 't']);
        $a = $this->cafe();
        $b = $this->cafe();
        $this->withToken('t')->postJson('/api/admin/productos/reordenar', ['ids' => [$b->id, $a->id]])->assertOk();
        $slugs = collect($this->getJson('/api/catalogo')->json('0.productos'))->pluck('slug')->all();
        $this->assertSame([$b->slug, $a->slug], $slugs);
    }
}
