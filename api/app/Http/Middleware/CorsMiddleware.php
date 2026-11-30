<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * El sitio llama a la API a través del proxy de Next (sin CORS). Esto cubre
 * los casos en que algo llega desde otro origen permitido, y localhost en local.
 */
class CorsMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $origen = (string) $request->headers->get('Origin');
        $permitidos = config('tienda.cors_origins');
        $esLocal = app()->environment('local') && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $origen);
        $permitido = $origen !== '' && ($esLocal || in_array($origen, $permitidos, true));

        $respuesta = $request->isMethod('OPTIONS') ? response('', 204) : $next($request);

        if ($permitido) {
            $respuesta->headers->set('Access-Control-Allow-Origin', $origen);
            $respuesta->headers->set('Vary', 'Origin');
            $respuesta->headers->set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
            $respuesta->headers->set('Access-Control-Allow-Headers', 'Authorization, Content-Type, Accept, X-Requested-With');
        }

        return $respuesta;
    }
}
