<?php

use Illuminate\Support\Facades\Route;

// La API no tiene páginas: el sitio público vive en web/ (Next.js).
Route::get('/', fn () => response()->json(['servicio' => 'Santo Monte API', 'salud' => url('/up')]));
