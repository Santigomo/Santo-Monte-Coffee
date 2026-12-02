<?php

namespace App\Support;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Avisa al sitio Next que regenere su caché después de un cambio en el panel.
 * Sin esto, el dueño cambia algo, recarga, no ve el cambio y lo vuelve a cambiar.
 * Es best-effort: nunca hace fallar la operación que lo llamó.
 */
class Sitio
{
    private static bool $enviado = false;

    public static function revalidar(): void
    {
        $url = config('tienda.sitio_url');
        $secreto = config('tienda.revalidar_secreto');
        if (self::$enviado || ! $url || ! $secreto) {
            return;
        }
        self::$enviado = true; // una sola vez por proceso aunque se guarden varias cosas

        try {
            Http::timeout(4)->withHeaders(['X-Revalidar-Secreto' => $secreto])->post("{$url}/api/revalidar");
        } catch (Throwable $e) {
            Log::info('Sitio::revalidar no respondió', ['error' => $e->getMessage()]);
        }
    }
}
