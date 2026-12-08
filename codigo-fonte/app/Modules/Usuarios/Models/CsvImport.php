<?php

namespace App\Modules\Usuarios\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CsvImport extends Model
{
    protected $fillable = [
        'user_id', 'filename', 'status',
        'total_rows', 'processed_rows', 'error_rows',
        'skipped_rows', 'error_message', 'file_path',
    ];

    protected $casts = [
        'total_rows'     => 'integer',
        'processed_rows' => 'integer',
        'error_rows'     => 'integer',
        'skipped_rows'   => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
