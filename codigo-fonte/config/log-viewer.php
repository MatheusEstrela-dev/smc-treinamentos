<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Log Viewer
    |--------------------------------------------------------------------------
    */

    'enabled' => env('LOG_VIEWER_ENABLED', true),

    'api_only' => env('LOG_VIEWER_API_ONLY', false),

    'require_auth_in_production' => true,

    'route_domain' => null,

    'route_path' => 'log-viewer',

    'assets_path' => 'vendor/log-viewer',

    'back_to_system_url' => config('app.url', null),

    'back_to_system_label' => null,

    'timezone' => null,

    'datetime_format' => 'Y-m-d H:i:s',

    /*
    |--------------------------------------------------------------------------
    | Log Viewer route middleware
    |--------------------------------------------------------------------------
    |
    | 'web' garante sessão/CSRF; 'auth' exige usuário autenticado.
    | Em local, o gate em AppServiceProvider::boot() sempre retorna true.
    |
    */

    // Access control handled by LogViewer::auth() in AppServiceProvider.
    // Not using Laravel's 'auth' middleware because this app uses JWT (no
    // named 'login' route) and the auth callback already gates prod access.
    'middleware' => [
        'web',
    ],

    'api_middleware' => [
        \Opcodes\LogViewer\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        \Opcodes\LogViewer\Http\Middleware\AuthorizeLogViewer::class,
    ],

    'api_stateful_domains' => env('LOG_VIEWER_API_STATEFUL_DOMAINS') ? explode(',', env('LOG_VIEWER_API_STATEFUL_DOMAINS')) : null,

    'hosts' => [
        'local' => [
            'name' => ucfirst(env('APP_ENV', 'local')),
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Include file patterns
    |--------------------------------------------------------------------------
    |
    | Restringe ao diretório de logs do Laravel.
    |
    */

    'include_files' => [
        storage_path('logs/*.log'),
        storage_path('logs/**/*.log'),
    ],

    'exclude_files' => [],

    'hide_unknown_files' => true,

    'shorter_stack_trace_excludes' => [
        '/vendor/symfony/',
        '/vendor/laravel/framework/',
        '/vendor/barryvdh/laravel-debugbar/',
    ],

    'cache_driver' => env('LOG_VIEWER_CACHE_DRIVER', null),

    'cache_key_prefix' => 'lv',

    'lazy_scan_chunk_size_in_mb' => env('LOG_VIEWER_MAX_FILE_SIZE', 100),

    'strip_extracted_context' => true,

    'per_page_options' => [10, 25, 50, 100, 250, 500],

    'defaults' => [
        'use_local_storage'      => true,
        'folder_sorting_method'  => 'ModifiedTime',
        'folder_sorting_order'   => 'desc',
        'file_sorting_method'    => 'ModifiedTime',
        'log_sorting_order'      => 'desc',
        'per_page'               => 25,
        'theme'                  => 'System',
        'shorter_stack_traces'   => false,
    ],

    // shell_exec is disabled in 99-security.ini; setting this to true skips
    // Utils::getLocalIP() which calls shell_exec("hostname -I") on Linux.
    'exclude_ip_from_identifiers' => env('LOG_VIEWER_EXCLUDE_IP_FROM_IDENTIFIERS', true),

    'root_folder_prefix' => 'root',
];
