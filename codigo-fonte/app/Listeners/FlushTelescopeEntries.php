<?php

namespace App\Listeners;

use Laravel\Octane\Events\RequestTerminated;
use Laravel\Telescope\Contracts\EntriesRepository;
use Laravel\Telescope\Telescope;

class FlushTelescopeEntries
{
    public function handle(RequestTerminated $event): void
    {
        if (class_exists(Telescope::class) && Telescope::isRecording()) {
            Telescope::store(app(EntriesRepository::class));
        }
    }
}
