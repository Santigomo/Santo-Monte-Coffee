<?php

namespace App\Support;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\ImageManager;
use Throwable;

/**
 * Reduce y convierte a WebP las fotos que se suben (o que siembran los seeders).
 * Una foto de celular de 5–10 MB queda en 100–250 KB. WebP conserva la
 * transparencia, así que sirve también para las bolsas recortadas.
 */
class ImageOptimizer
{
    /**
     * Guarda la imagen optimizada en el disco public y devuelve su ruta relativa.
     * Si algo falla, guarda el original: mejor una imagen pesada que una subida rota.
     */
    public static function guardar(string $rutaOrigen, string $carpeta, ?int $maxPx = null): string
    {
        $extension = strtolower(pathinfo($rutaOrigen, PATHINFO_EXTENSION));
        $nombre = Str::random(40); // nunca se repite una URL: se puede cachear sin miedo

        // Los GIF pueden ser animados: se guardan tal cual.
        if ($extension === 'gif') {
            return self::guardarOriginal($rutaOrigen, $carpeta, $nombre, $extension);
        }

        try {
            $maxPx ??= config('tienda.max_image_px');
            self::prepararMemoria($rutaOrigen);
            $imagen = self::manager()->decodePath($rutaOrigen);
            $imagen->scaleDown($maxPx, $maxPx); // nunca agranda
            $binario = (string) $imagen->encode(new WebpEncoder(quality: config('tienda.image_quality'), strip: true));
            $ruta = "{$carpeta}/{$nombre}.webp";
            Storage::disk('public')->put($ruta, $binario);

            return $ruta;
        } catch (Throwable $e) {
            Log::warning('ImageOptimizer: se guarda el original', ['archivo' => $rutaOrigen, 'error' => $e->getMessage()]);

            return self::guardarOriginal($rutaOrigen, $carpeta, $nombre, $extension ?: 'jpg');
        }
    }

    private static function manager(): ImageManager
    {
        $driver = config('tienda.image_driver');
        $usarImagick = $driver === 'imagick' || ($driver === 'auto' && extension_loaded('imagick'));

        return new ImageManager($usarImagick ? ImagickDriver::class : GdDriver::class);
    }

    /**
     * GD decodifica dentro de la memoria de PHP (unos 5,5 bytes por píxel).
     * Una foto de 50 MP con el límite de 128 MB provoca un error FATAL que
     * ningún try/catch atrapa, así que subimos el límite de esta petición antes.
     */
    private static function prepararMemoria(string $ruta): void
    {
        if (extension_loaded('imagick') && config('tienda.image_driver') !== 'gd') {
            return; // Imagick decodifica fuera de la memoria de PHP
        }
        $info = @getimagesize($ruta);
        if (! $info) {
            return;
        }
        $necesario = (int) ($info[0] * $info[1] * 5.5) + 64 * 1024 * 1024;
        $tope = 768 * 1024 * 1024;
        if ($necesario > $tope) {
            throw new \RuntimeException('Imagen demasiado grande para GD');
        }
        $actual = self::bytes((string) ini_get('memory_limit'));
        if ($actual !== -1 && $actual < $necesario) {
            ini_set('memory_limit', (string) $necesario);
        }
    }

    private static function bytes(string $valor): int
    {
        if ($valor === '-1') {
            return -1;
        }
        $n = (int) $valor;

        return match (strtolower(substr($valor, -1))) {
            'g' => $n * 1024 ** 3,
            'm' => $n * 1024 ** 2,
            'k' => $n * 1024,
            default => $n,
        };
    }

    private static function guardarOriginal(string $origen, string $carpeta, string $nombre, string $extension): string
    {
        $ruta = "{$carpeta}/{$nombre}.{$extension}";
        Storage::disk('public')->put($ruta, (string) file_get_contents($origen));

        return $ruta;
    }
}
