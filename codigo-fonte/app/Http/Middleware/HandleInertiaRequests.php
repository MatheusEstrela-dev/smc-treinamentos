<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {

        return parent::version($request);

    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),

            // Dados do usuário autenticado disponíveis em todas as páginas React.
            // Wrapped in closure (lazy) so it's evaluated AFTER auth.jwt route middleware runs.
            'auth' => fn () => [
                'user' => $request->user() ? [
                    'id'            => $request->user()->id,
                    'name'          => $request->user()->name,
                    'codigo_pessoa' => $request->user()->codigo_pessoa,
                    'email'         => $request->user()->email,
                    'roles'         => $request->user()->getRoleNames()->values()->all(),
                    'perfil'        => $request->user()->perfil,
                ] : null,
            ],

            // Mensagens flash (success, error, warning)
            'flash' => [
                'success' => fn() => $request->session()->get('success'),
                'error' => fn() => $request->session()->get('error'),
                'warning' => fn() => $request->session()->get('warning'),
            ],

            'status' => fn() => $request->session()->get('status'),
        ];
    }
}
