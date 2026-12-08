<?php

namespace App\Modules\Usuarios\Events;

use App\Modules\Usuarios\Models\CsvImport;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CsvImportUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public readonly CsvImport $import) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("csv-import.{$this->import->id}"),
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'import' => $this->import->toArray(),
        ];
    }
}
