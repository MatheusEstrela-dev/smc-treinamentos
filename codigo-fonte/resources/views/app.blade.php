<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {{-- Inertia injeta <title> e meta tags aqui --}}
        @inertiaHead

        {{-- React Fast Refresh (HMR dev) --}}
        @viteReactRefresh

        {{-- Ziggy: injeta rotas nomeadas para uso do helper route() no frontend --}}
        @routes

        {{-- Assets compilados pelo Vite --}}
        @vite(['resources/js/app.tsx'])
    </head>
    <body class="antialiased bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        {{-- Inertia monta a app React aqui --}}
        @inertia
    </body>
</html>
