<?php

namespace App\Application\Auth\Handlers;

use App\Application\Auth\Commands\ResetPasswordCommand;
use App\Domain\Auth\Exceptions\InvalidResetTokenException;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

final class ResetPasswordHandler
{
    private const EXPIRY_MINUTES = 60;

    public function handle(ResetPasswordCommand $command): void
    {
        $record = DB::table('password_reset_tokens')
            ->where('token', $command->token)
            ->first();

        if ($record === null) {
            throw new InvalidResetTokenException();
        }

        $createdAt = \Carbon\Carbon::parse($record->created_at);

        if ($createdAt->addMinutes(self::EXPIRY_MINUTES)->isPast()) {
            DB::table('password_reset_tokens')->where('token', $command->token)->delete();
            throw new InvalidResetTokenException();
        }

        $user = User::where('email', $record->email)->first();

        if ($user === null) {
            throw new InvalidResetTokenException();
        }

        $user->password = Hash::make($command->password);
        $user->save();

        DB::table('password_reset_tokens')->where('email', $record->email)->delete();
    }
}
