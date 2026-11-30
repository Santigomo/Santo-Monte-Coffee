<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aviso;
use App\Support\Sitio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** El panel edita siempre la misma fila de aviso. */
class AvisoAdminController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(Aviso::orderBy('orden')->firstOrCreate([], ['texto' => '', 'activo' => false]));
    }

    public function update(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'etiqueta' => 'nullable|string|max:40',
            'texto' => 'required_if:activo,true|nullable|string|max:200',
            'texto_en' => 'nullable|string|max:200',
            'cta_texto' => 'nullable|string|max:40',
            'cta_texto_en' => 'nullable|string|max:40',
            'cta_url' => 'nullable|string|max:300',
            'activo' => 'boolean',
        ]);
        $aviso = Aviso::orderBy('orden')->firstOrCreate([], ['texto' => '', 'activo' => false]);
        $aviso->update([...$datos, 'texto' => $datos['texto'] ?? '', 'activo' => $datos['activo'] ?? false]);
        Sitio::revalidar();

        return response()->json($aviso);
    }
}
