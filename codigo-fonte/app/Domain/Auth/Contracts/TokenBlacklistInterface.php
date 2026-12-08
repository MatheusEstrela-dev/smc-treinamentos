<?php

namespace App\Domain\Auth\Contracts;

interface TokenBlacklistInterface
{
    /**
     * Revoke a token, storing it in the blacklist until it expires.
     *
     * @param string $token   Raw JWT string
     * @param int    $ttlSecs Seconds until the token would naturally expire
     */
    public function revoke(string $token, int $ttlSecs): void;

    /**
     * Check whether a token has been revoked.
     */
    public function isRevoked(string $token): bool;
}
