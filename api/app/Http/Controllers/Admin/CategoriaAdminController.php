<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Categoria;
use App\Models\Producto;
use App\Support\Sitio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoriaAdminController extends Controller
{
    use Reordenar;

    public function index(): JsonResponse
    {
        return response()->json(Categoria::withCount('productos')->orderBy('orden')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $datos = $this->validar($request);
        $datos['orden'] = (int) Categoria::max('orden') + 1;
        $categoria = Categoria::create($datos);
        Sitio::revalidar();

        return response()->json($categoria, 201);
    }

    public function update(Request $request, Categoria $categoria): JsonResponse
    {
        $categoria->update($this->validar($request));
        Sitio::revalidar();

        return response()->json($categoria);
    }

    public function destroy(Categoria $categoria): JsonResponse
    {
        // No se borra una categoría con productos: primero se mueven o se apagan.
        if ($categoria->productos()->exists() || Producto::where('categoria_id', $categoria->id)->exists()) {
            return response()->json(['message' => 'La categoría tiene productos. Muévelos o apágala en lugar de borrarla.'], 422);
        }
        $categoria->delete();
        Sitio::revalidar();

        return response()->json(['ok' => true]);
    }

    public function reordenar(Request $request): JsonResponse
    {
        return $this->reordenarModelo($request, Categoria::class);
    }

    private function validar(Request $request): array
    {
        return $request->validate([
            'nombre' => 'required|string|max:120',
            'nombre_en' => 'nullable|string|max:120',
            'descripcion' => 'nullable|string|max:2000',
            'descripcion_en' => 'nullable|string|max:2000',
            'modo_vitrina' => 'nullable|in:grid,carrusel,proximamente',
            'padre_id' => 'nullable|integer|exists:categorias,id',
            'activa' => 'boolean',
        ]);
    }
}
