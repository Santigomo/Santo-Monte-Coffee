<?php

namespace App\Http\Controllers\Admin;

use App\Support\Sitio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** POST {recurso}/reordenar con {ids: [3,1,2]}: el orden es la posición en la lista. */
trait Reordenar
{
    protected function reordenarModelo(Request $request, string $clase): JsonResponse
    {
        $ids = $request->validate(['ids' => 'required|array', 'ids.*' => 'integer'])['ids'];
        DB::transaction(function () use ($ids, $clase) {
            foreach ($ids as $posicion => $id) {
                $clase::whereKey($id)->update(['orden' => $posicion]);
            }
        });
        Sitio::revalidar();

        return response()->json(['ok' => true]);
    }
}
