<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Protege /api/admin/*: Bearer comparado en tiempo constante (hash_equals). */
class AdminToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $esperado = (string) config('tienda.admin_token');
        $recibido = (string) $request->bearerToken();

        if ($esperado === '' || $recibido === '' || ! hash_equals($esperado, $recibido)) {
            return response()->json(['message' => 'No autorizado'], 401);
        }

        return $next($request);
    }
}
