<?php

namespace App\Http\Controllers;

use App\Models\Aviso;
use App\Models\Categoria;
use App\Models\Producto;
use App\Support\Serializador;
use Illuminate\Http\JsonResponse;

/** Todo lo público. Solo lectura y sin cifras de inventario. */
class CatalogoController extends Controller
{
    /** Categorías activas (de primer nivel) con sus productos activos. */
    public function index(): JsonResponse
    {
        $categorias = Categoria::where('activa', true)->whereNull('padre_id')->orderBy('orden')
            ->with(['productos' => fn ($q) => $q->where('activo', true)->with(['medios', 'sedes'])])
            ->get();

        return response()->json($categorias->map(fn ($c) => Serializador::categoria($c))->values());
    }

    /** Ficha por SLUG (lo público se resuelve por slug; el panel, por id). */
    public function show(Producto $producto): JsonResponse
    {
        abort_unless($producto->activo, 404);
        $producto->load(['medios', 'sedes', 'categoria']);

        return response()->json(Serializador::producto($producto, true));
    }

    /**
     * {id: disponible}. Se consulta sin caché justo antes de enviar el pedido,
     * para avisar si algo se agotó mientras el catálogo estaba abierto.
     */
    public function stock(): JsonResponse
    {
        $productos = Producto::where('activo', true)->with('sedes')->get();

        return response()
            ->json($productos->mapWithKeys(fn ($p) => [$p->id => ! $p->disponibilidad()['agotado'] && ! $p->proximamente]))
            ->header('Cache-Control', 'no-store');
    }

    public function aviso(): JsonResponse
    {
        return response()->json(Serializador::aviso(Aviso::where('activo', true)->orderBy('orden')->first()));
    }
}
