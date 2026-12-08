<?php

namespace App\Infrastructure\Auth\Services;

use App\Domain\Auth\Contracts\TokenBlacklistInterface;
use Illuminate\Support\Facades\Redis;

final class DragonflyTokenBlacklist implements TokenBlacklistInterface
{
    private const PREFIX = 'jwt_blacklist:';

    public function revoke(string $token, int $ttlSecs): void
    {
        $key = self::PREFIX . hash('sha256', $token);
        Redis::setex($key, $ttlSecs, '1');
    }

    public function isRevoked(string $token): bool
    {
        $key = self::PREFIX . hash('sha256', $token);

        return (bool) Redis::exists($key);
    }
}
