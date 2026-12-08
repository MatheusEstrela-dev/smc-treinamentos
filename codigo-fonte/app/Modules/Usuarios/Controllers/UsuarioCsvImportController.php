<?php

namespace App\Modules\Usuarios\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Usuarios\Jobs\ProcessCsvJob;
use App\Modules\Usuarios\Models\CsvImport;
use App\Modules\Usuarios\Requests\CsvImportRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class UsuarioCsvImportController extends Controller
{
    public function store(CsvImportRequest $request): JsonResponse
    {
        $file = $request->file('file');
        $path = $file->store('csv_uploads', 'csv');  // Azure Blob em prod, local em dev

        $import = CsvImport::create([
            'user_id'  => Auth::id(),
            'filename' => $file->getClientOriginalName(),
            'status'   => 'pending',
            'file_path'=> $path,
        ]);

        ProcessCsvJob::dispatch($import->id);

        return response()->json(['import_id' => $import->id]);
    }

    public function index(): JsonResponse
    {
        $imports = CsvImport::where('user_id', Auth::id())
            ->latest()
            ->paginate(10);

        return response()->json($imports);
    }
}
