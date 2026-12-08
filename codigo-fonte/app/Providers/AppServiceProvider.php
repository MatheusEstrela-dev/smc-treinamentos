<?php

namespace App\Providers;

use App\Models\User;
use App\Modules\Auditoria\Listeners\AuditoriaAuthListener;
use App\Modules\Auditoria\Observers\AuditoriaObserver;
use App\Modules\Organizacao\Models\Cargo;
use App\Modules\Organizacao\Models\Empresa;
use App\Modules\Organizacao\Models\Perfil;
use App\Modules\Organizacao\Models\UnidadeSeo;
use App\Modules\Treinamento\Models\Categoria;
use App\Modules\Treinamento\Models\Lancamento;
use App\Modules\Treinamento\Models\Subcategoria;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use League\Flysystem\AzureBlobStorage\AzureBlobStorageAdapter;
use League\Flysystem\Filesystem;
use MicrosoftAzure\Storage\Blob\BlobRestProxy;
class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (app()->environment('production')) {
            URL::forceScheme('https');
        }

        // Registra o driver Azure Blob Storage para o disco 'csv'.
        // Em produção, AZURE_STORAGE_CONNECTION_STRING ativa o Azure Blob;
        // em dev, o disco 'csv' cai no fallback 'local' (filesystems.php).
        Storage::extend('azure', fn($_, $config) => new FilesystemAdapter(
            new Filesystem($adapter = new AzureBlobStorageAdapter(
                BlobRestProxy::createBlobService($config['connection_string']),
                $config['container']
            )),
            $adapter,
            $config
        ));

        // Nota: Redis::purge() em cada RequestReceived foi removido.
        // No modo Octane/FrankenPHP, as conexões phpredis são mantidas vivas
        // entre requests pelo worker. Chamar purge() força reconexão a cada
        // request — o que falha no contexto de fibers do FrankenPHP e causa
        // fallback para PredisConnection (que dá timeout).


        RateLimiter::for('login', fn(Request $r) => Limit::perMinute(5)->by($r->input('email').'|'.$r->ip()));

        if (class_exists(\Opcodes\LogViewer\Facades\LogViewer::class)) {
            \Opcodes\LogViewer\Facades\LogViewer::auth(function ($request) {
                if (app()->environment('local')) {
                    return true;
                }

                return $request->user()?->hasRole('admin') ?? false;
            });
        }

        Route::model('categoria', Categoria::class);
        Route::model('subcategoria', Subcategoria::class);

        // ─── Auditoria: observers de modelos ─────────────────────────────────
        foreach ([
            Empresa::class, UnidadeSeo::class, Perfil::class,
            Cargo::class, Categoria::class, Subcategoria::class,
            User::class, Lancamento::class,
        ] as $model) {
            $model::observe(AuditoriaObserver::class);
        }

        // ─── Auditoria: eventos de autenticação ───────────────────────────────
        Event::listen([Login::class, Logout::class, Failed::class], AuditoriaAuthListener::class);
    }
}
