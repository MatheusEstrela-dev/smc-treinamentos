<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('csv-import.{importId}', function ($user, $importId) {
    return \App\Modules\Usuarios\Models\CsvImport::where('id', $importId)
        ->where('user_id', $user->id)
        ->exists();
});
