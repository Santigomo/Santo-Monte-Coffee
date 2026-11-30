<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Sede;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SedeAdminController extends Controller
{
    use Reordenar;

    public function index(): JsonResponse
    {
        return response()->json(Sede::orderBy('orden')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $datos = $this->validar($request);
        $datos['orden'] = (int) Sede::max('orden') + 1;

        return response()->json(Sede::create($datos), 201);
    }

    public function update(Request $request, Sede $sede): JsonResponse
    {
        $sede->update($this->validar($request));

        return response()->json($sede);
    }

    public function destroy(Sede $sede): JsonResponse
    {
        if (Sede::count() <= 1) {
            return response()->json(['message' => 'Debe quedar al menos una sede.'], 422);
        }
        $sede->delete();

        return response()->json(['ok' => true]);
    }

    public function reordenar(Request $request): JsonResponse
    {
        return $this->reordenarModelo($request, Sede::class);
    }

    private function validar(Request $request): array
    {
        return $request->validate([
            'nombre' => 'required|string|max:120',
            'direccion' => 'nullable|string|max:200',
            'ciudad' => 'nullable|string|max:120',
            'barrio' => 'nullable|string|max:120',
            'telefono' => 'nullable|string|max:40',
            'whatsapp' => 'nullable|string|max:40',
            'horario' => 'nullable|string|max:200',
            'principal' => 'boolean',
            'activa' => 'boolean',
        ]);
    }
}
