<?php

use App\Http\Controllers\Admin\AvisoAdminController;
use App\Http\Controllers\Admin\CategoriaAdminController;
use App\Http\Controllers\Admin\ProductoAdminController;
use App\Http\Controllers\Admin\SedeAdminController;
use App\Http\Controllers\CatalogoController;
use Illuminate\Support\Facades\Route;

// ── Público, solo lectura ──
Route::prefix('catalogo')->group(function () {
    Route::get('/', [CatalogoController::class, 'index']);
    Route::get('/stock', [CatalogoController::class, 'stock']); // sin caché
    Route::get('/aviso', [CatalogoController::class, 'aviso']);
    Route::get('/productos/{producto:slug}', [CatalogoController::class, 'show']); // por SLUG
});

// ── Panel ── (token Bearer; rutas de palabra fija ANTES que {producto}, o "resumen" se toma como id → 404)
Route::middleware(['throttle:admin-api', 'admin.token'])->prefix('admin')->group(function () {
    Route::get('ping', fn () => ['ok' => true]); // el login comprueba aquí que el token sirve

    Route::get('productos/resumen', [ProductoAdminController::class, 'resumen']);
    Route::post('productos/reordenar', [ProductoAdminController::class, 'reordenar']);
    Route::get('productos', [ProductoAdminController::class, 'index']);
    Route::post('productos', [ProductoAdminController::class, 'store']);
    Route::get('productos/{producto}', [ProductoAdminController::class, 'show']);
    Route::patch('productos/{producto}', [ProductoAdminController::class, 'update']); // FormData + _method=PATCH si hay archivos
    Route::delete('productos/{producto}', [ProductoAdminController::class, 'destroy']);
    Route::patch('productos/{producto}/stock', [ProductoAdminController::class, 'stock']);
    Route::post('productos/{producto}/medios/reordenar', [ProductoAdminController::class, 'reordenarMedios']);
    Route::delete('medios/{medio}', [ProductoAdminController::class, 'borrarMedio']);

    Route::post('categorias/reordenar', [CategoriaAdminController::class, 'reordenar']);
    Route::apiResource('categorias', CategoriaAdminController::class)->except('show');

    Route::post('sedes/reordenar', [SedeAdminController::class, 'reordenar']);
    Route::apiResource('sedes', SedeAdminController::class)->except('show')->parameters(['sedes' => 'sede']);

    Route::get('aviso', [AvisoAdminController::class, 'show']);
    Route::patch('aviso', [AvisoAdminController::class, 'update']);
});

Route::options('{any}', fn () => response('', 204))->where('any', '.*'); // preflight CORS
