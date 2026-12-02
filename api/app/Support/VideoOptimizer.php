<?php

namespace App\Support;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Recomprime los videos subidos desde el panel a H.264 sin audio.
 * Solo se usa la versión comprimida si quedó más liviana que el original.
 */
class VideoOptimizer
{
    /** @return array{ruta: string, poster: ?string} */
    public static function guardar(string $rutaOrigen, string $carpeta): array
    {
        $nombre = Str::random(40);
        $tmp = sys_get_temp_dir()."/{$nombre}-opt.mp4";
        $max = config('tienda.max_video_px');

        $proceso = Process::timeout(180)->run([
            config('tienda.ffmpeg'), '-y', '-v', 'error', '-i', $rutaOrigen,
            '-an', // sin audio: el sitio los reproduce silenciados
            '-c:v', 'libx264', '-crf', (string) config('tienda.video_crf'), '-preset', 'veryfast', // veryfast: amable con un VPS de 1 núcleo
            '-vf', "scale='min({$max},iw)':-2", // nunca agranda
            '-movflags', '+faststart', // empieza a reproducirse antes de bajar completo
            $tmp,
        ]);

        $usarOptimizado = $proceso->successful() && is_file($tmp) && filesize($tmp) < filesize($rutaOrigen);
        if (! $proceso->successful()) {
            Log::warning('VideoOptimizer: FFmpeg falló, se guarda el original', ['error' => $proceso->errorOutput()]);
        }

        $extension = $usarOptimizado ? 'mp4' : (strtolower(pathinfo($rutaOrigen, PATHINFO_EXTENSION)) ?: 'mp4');
        $ruta = "{$carpeta}/{$nombre}.{$extension}";
        Storage::disk('public')->put($ruta, (string) file_get_contents($usarOptimizado ? $tmp : $rutaOrigen));
        @unlink($tmp);

        return ['ruta' => $ruta, 'poster' => VideoPoster::crear(Storage::disk('public')->path($ruta), $carpeta)];
    }
}
