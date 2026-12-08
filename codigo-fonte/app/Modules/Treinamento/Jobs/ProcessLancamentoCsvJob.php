<?php

namespace App\Modules\Treinamento\Jobs;

use App\Modules\Usuarios\Events\CsvImportUpdated;
use App\Modules\Usuarios\Models\CsvImport;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ProcessLancamentoCsvJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $timeout = 600;
    public int $tries   = 3;
    public array $backoff = [30, 60, 120];

    public function __construct(protected int $importId) {}

    public function handle(): void
    {
        $import = CsvImport::findOrFail($this->importId);
        $import->update(['status' => 'processing']);

        $pythonApiUrl = config('services.python_api.url', 'http://smc-python-api:8000');

        try {
            // Lê do Azure Blob (prod) ou local (dev) — funciona em qualquer container
            $fileContents = Storage::disk('csv')->get($import->file_path);

            $response = Http::timeout(580)
                ->attach('file', $fileContents, $import->filename)
                ->post("{$pythonApiUrl}/csv/process", [
                    'target_table' => 'lancamentos',
                    'import_id'    => $import->id,
                ]);

            if ($response->successful()) {
                $data = $response->json();
                $import->update([
                    'status'         => 'done',
                    'total_rows'     => $data['total'],
                    'processed_rows' => $data['processed'],
                    'error_rows'     => $data['errors'],
                    'skipped_rows'   => $data['skipped'] ?? 0,
                ]);
            } else {
                throw new \Exception($response->body());
            }
        } catch (\Exception $e) {
            Log::error("LancamentoCsvImport #{$this->importId} falhou: " . $e->getMessage());
            $import->update([
                'status'        => 'failed',
                'error_message' => $e->getMessage(),
            ]);
        } finally {
            Storage::disk('csv')->delete($import->file_path);
            broadcast(new CsvImportUpdated($import->fresh()));
        }
    }

    public function failed(\Throwable $exception): void
    {
        CsvImport::find($this->importId)?->update([
            'status'        => 'failed',
            'error_message' => $exception->getMessage(),
        ]);
    }
}
