<?php

namespace App\Support;

use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/** Extrae un cuadro del video para usarlo como póster (lo que se ve mientras carga). */
class VideoPoster
{
    public static function crear(string $video, string $carpeta): ?string
    {
        $ruta = "{$carpeta}/".Str::random(40).'.jpg';
        $max = config('tienda.max_video_px');
        // 0,1 s para evitar el primer cuadro negro.
        $proceso = Process::timeout(60)->run([
            config('tienda.ffmpeg'), '-y', '-v', 'error', '-ss', '0.1', '-i', $video,
            '-frames:v', '1', '-vf', "scale='min({$max},iw)':-2", '-q:v', '4',
            Storage::disk('public')->path($ruta),
        ]);

        return $proceso->successful() ? $ruta : null;
    }
}
