<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Producto;
use App\Models\ProductoMedio;
use App\Models\Sede;
use App\Support\ImageOptimizer;
use App\Support\Sitio;
use App\Support\VideoOptimizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProductoAdminController extends Controller
{
    use Reordenar;

    /** Lista para el panel, con el stock total (aquí sí se ven cifras). */
    public function index(): JsonResponse
    {
        $productos = Producto::with(['medios', 'sedes', 'categoria'])->orderBy('orden')->get();

        return response()->json($productos->map(fn (Producto $p) => $this->datosPanel($p)));
    }

    /** Resumen de la portada del panel: agotados y por acabarse. */
    public function resumen(): JsonResponse
    {
        $productos = Producto::where('activo', true)->with('sedes')->get();
        $estado = $productos->map(fn ($p) => ['id' => $p->id, 'nombre' => $p->nombre, 'proceso' => $p->proceso, 'stock' => $p->stockTotal(), ...$p->disponibilidad()]);

        return response()->json([
            'activos' => $productos->count(),
            'agotados' => $estado->where('agotado', true)->values(),
            'por_acabarse' => $estado->where('por_acabarse', true)->values(),
        ]);
    }

    public function show(Producto $producto): JsonResponse
    {
        $producto->load(['medios', 'sedes', 'categoria', 'categorias']);

        return response()->json($this->datosPanel($producto));
    }

    public function store(Request $request): JsonResponse
    {
        $datos = $this->validar($request);
        $datos['orden'] = (int) Producto::max('orden') + 1;
        $producto = DB::transaction(function () use ($datos, $request) {
            $producto = Producto::create($datos);
            $this->sincronizarCategorias($producto, $request);
            // Toda sede nueva arranca con stock 0 para este producto.
            $producto->sedes()->syncWithoutDetaching(Sede::pluck('id')->mapWithKeys(fn ($id) => [$id => ['stock' => 0]])->all());

            return $producto;
        });
        $this->guardarArchivos($producto, $request);
        Sitio::revalidar();

        return response()->json($this->datosPanel($producto->fresh(['medios', 'sedes', 'categoria'])), 201);
    }

    /** Llega como POST con _method=PATCH: PHP no lee multipart en PATCH. */
    public function update(Request $request, Producto $producto): JsonResponse
    {
        $producto->update($this->validar($request, $producto));
        $this->sincronizarCategorias($producto, $request);
        $this->guardarArchivos($producto, $request);
        Sitio::revalidar();

        return response()->json($this->datosPanel($producto->fresh(['medios', 'sedes', 'categoria'])));
    }

    public function destroy(Producto $producto): JsonResponse
    {
        // Los medios se borran uno a uno para que su evento borre también los archivos.
        $producto->medios->each->delete();
        if ($producto->bolsa) {
            Storage::disk('public')->delete($producto->bolsa);
        }
        $producto->delete();
        Sitio::revalidar();

        return response()->json(['ok' => true]);
    }

    /** {stock: {sede_id: cantidad}} */
    public function stock(Request $request, Producto $producto): JsonResponse
    {
        $datos = $request->validate(['stock' => 'required|array', 'stock.*' => 'integer|min:0|max:100000']);
        $validas = Sede::pluck('id')->all();
        $sync = collect($datos['stock'])->filter(fn ($v, $sede) => in_array((int) $sede, $validas, true))
            ->mapWithKeys(fn ($v, $sede) => [(int) $sede => ['stock' => (int) $v]])->all();
        $producto->sedes()->syncWithoutDetaching($sync);
        Sitio::revalidar();

        return response()->json($this->datosPanel($producto->fresh(['medios', 'sedes', 'categoria'])));
    }

    /**
     * La portada ordena por el pivote de cada sección (categoria_producto.orden),
     * así que se actualizan los dos: si no, el cambio no se ve en el sitio.
     */
    public function reordenar(Request $request): JsonResponse
    {
        $ids = $request->validate(['ids' => 'required|array', 'ids.*' => 'integer'])['ids'];
        DB::transaction(function () use ($ids) {
            foreach ($ids as $posicion => $id) {
                Producto::whereKey($id)->update(['orden' => $posicion]);
                DB::table('categoria_producto')->where('producto_id', $id)->update(['orden' => $posicion]);
            }
        });
        Sitio::revalidar();

        return response()->json(['ok' => true]);
    }

    public function borrarMedio(ProductoMedio $medio): JsonResponse
    {
        $medio->delete(); // el modelo borra el archivo y su póster
        Sitio::revalidar();

        return response()->json(['ok' => true]);
    }

    public function reordenarMedios(Request $request, Producto $producto): JsonResponse
    {
        $ids = $request->validate(['ids' => 'required|array', 'ids.*' => 'integer'])['ids'];
        foreach ($ids as $posicion => $id) {
            $producto->medios()->whereKey($id)->update(['orden' => $posicion]);
        }
        Sitio::revalidar();

        return response()->json(['ok' => true]);
    }

    private function validar(Request $request, ?Producto $producto = null): array
    {
        // Las listas pueden llegar como texto separado por comas desde el formulario.
        foreach (['notas', 'notas_en', 'presentaciones'] as $campo) {
            if (is_string($request->input($campo))) {
                $request->merge([$campo => array_values(array_filter(array_map('trim', explode(',', $request->input($campo))), 'strlen'))]);
            }
        }

        $datos = $request->validate([
            'categoria_id' => [$producto ? 'sometimes' : 'required', 'integer', 'exists:categorias,id'],
            'nombre' => [$producto ? 'sometimes' : 'required', 'string', 'max:120'],
            'nombre_en' => 'nullable|string|max:120',
            'proceso' => 'nullable|in:lavado,natural,honey',
            'titular' => 'nullable|string|max:200',
            'titular_en' => 'nullable|string|max:200',
            'descripcion' => 'nullable|string|max:5000',
            'descripcion_en' => 'nullable|string|max:5000',
            'perfil' => 'nullable|string|max:120',
            'perfil_en' => 'nullable|string|max:120',
            'para_ti_si' => 'nullable|string|max:200',
            'para_ti_si_en' => 'nullable|string|max:200',
            'notas' => 'nullable|array|max:8',
            'notas.*' => 'string|max:40',
            'notas_en' => 'nullable|array|max:8',
            'notas_en.*' => 'string|max:40',
            'presentaciones' => 'nullable|array|max:6',
            'presentaciones.*' => 'integer|min:1|max:10000',
            'precio_cop' => 'nullable|integer|min:0',
            'controla_stock' => 'boolean',
            'stock_minimo' => 'integer|min:0|max:1000',
            'es_cafe' => 'boolean',
            'finca' => 'nullable|string|max:120',
            'productor' => 'nullable|string|max:120',
            'region' => 'nullable|string|max:120',
            'altitud_msnm' => 'nullable|integer|min:0|max:5000',
            'puntaje_sca' => 'nullable|numeric|min:0|max:100',
            'es_kit' => 'boolean',
            'proximamente' => 'boolean',
            'limitado' => 'boolean',
            'activo' => 'boolean',
            'destacado' => 'boolean',
            // Archivos: se valida el tipo real (mimes revisa el contenido, no solo la extensión).
            'bolsa_archivo' => 'nullable|file|mimes:png,webp|max:20480',
            'medios_nuevos' => 'nullable|array|max:10',
            'medios_nuevos.*' => 'file|mimetypes:image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm|max:131072',
            'categorias_extra' => 'nullable|array',
            'categorias_extra.*' => 'integer|exists:categorias,id',
        ]);

        return collect($datos)->except(['bolsa_archivo', 'medios_nuevos', 'categorias_extra'])->all();
    }

    /** La categoría casa siempre está en el pivote; las extra se suman. */
    private function sincronizarCategorias(Producto $producto, Request $request): void
    {
        $ids = collect($request->input('categorias_extra', []))->map(fn ($v) => (int) $v)
            ->push($producto->categoria_id)->unique();
        $actuales = $producto->categorias()->pluck('categoria_producto.orden', 'categorias.id');
        $producto->categorias()->sync($ids->mapWithKeys(fn ($id) => [$id => ['orden' => $actuales[$id] ?? $producto->orden]])->all());
    }

    private function guardarArchivos(Producto $producto, Request $request): void
    {
        $bolsa = $request->file('bolsa_archivo');
        if ($bolsa instanceof UploadedFile) {
            if ($producto->bolsa) {
                Storage::disk('public')->delete($producto->bolsa);
            }
            $producto->update(['bolsa' => ImageOptimizer::guardar($this->conExtension($bolsa), 'productos')]);
        }

        $orden = (int) $producto->medios()->max('orden') + 1;
        foreach ($request->file('medios_nuevos', []) as $archivo) {
            $esVideo = str_starts_with((string) $archivo->getMimeType(), 'video/');
            if ($esVideo) {
                $r = VideoOptimizer::guardar($this->conExtension($archivo), 'productos');
                $producto->medios()->create(['tipo' => 'video', 'ruta' => $r['ruta'], 'poster' => $r['poster'], 'orden' => $orden++]);
            } else {
                $producto->medios()->create(['tipo' => 'imagen', 'ruta' => ImageOptimizer::guardar($this->conExtension($archivo), 'productos'), 'orden' => $orden++]);
            }
        }
    }

    /** Copia la subida temporal con su extensión real (los optimizadores la usan). */
    private function conExtension(UploadedFile $archivo): string
    {
        $extension = $archivo->guessExtension() ?: $archivo->getClientOriginalExtension() ?: 'bin';
        $destino = $archivo->getRealPath().'.'.$extension;
        copy($archivo->getRealPath(), $destino);
        app()->terminating(fn () => @unlink($destino));

        return $destino;
    }

    private function datosPanel(Producto $p): array
    {
        return [
            ...$p->toArray(),
            'bolsa_url' => $p->bolsa ? Storage::disk('public')->url($p->bolsa) : null,
            'medios' => $p->medios->map(fn ($m) => [...$m->toArray(), 'url' => Storage::disk('public')->url($m->ruta), 'poster_url' => $m->poster ? Storage::disk('public')->url($m->poster) : null])->all(),
            'stock_por_sede' => $p->sedes->mapWithKeys(fn ($s) => [$s->id => (int) $s->pivot->stock])->all(),
            'stock_total' => $p->stockTotal(),
            'categorias_extra' => $p->relationLoaded('categorias') ? $p->categorias->pluck('id')->reject(fn ($id) => $id === $p->categoria_id)->values()->all() : [],
            ...$p->disponibilidad(),
        ];
    }
}
