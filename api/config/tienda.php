<?php

/*
 * Configuración propia de Santo Monte.
 * Se lee SIEMPRE con config('tienda.*'), nunca con env() en el código:
 * en producción se corre `php artisan config:cache` y desde ahí env()
 * devuelve null fuera de config/.
 */
return [
    // Token del panel. Debe ser IDÉNTICO al ADMIN_TOKEN del frontend.
    'admin_token' => env('ADMIN_TOKEN'),
    'timezone' => env('TIENDA_TIMEZONE', 'America/Bogota'),
    // URL pública del sitio Next, para pedirle que regenere su caché al guardar.
    'sitio_url' => rtrim((string) env('SITIO_URL', ''), '/'),
    'revalidar_secreto' => env('REVALIDAR_SECRETO'),
    // Fotos: lado más largo y calidad WebP.
    'max_image_px' => (int) env('MAX_IMAGE_PX', 1800),
    'image_quality' => (int) env('IMAGE_QUALITY', 87),
    'image_driver' => env('IMAGE_DRIVER', 'auto'), // auto | gd | imagick
    // Videos subidos desde el panel.
    'ffmpeg' => env('FFMPEG_PATH', 'ffmpeg'),
    'max_video_px' => (int) env('MAX_VIDEO_PX', 720),
    'video_crf' => (int) env('VIDEO_CRF', 30),
    'cors_origins' => array_values(array_filter(array_map('trim',
        explode(',', (string) env('CORS_ALLOWED_ORIGINS', ''))))),
];
