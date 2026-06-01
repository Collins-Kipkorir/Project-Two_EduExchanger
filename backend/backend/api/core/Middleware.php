<?php
require_once __DIR__ . '/JWT.php';
require_once __DIR__ . '/Response.php';

class Middleware {
    public static function requireAuth(): array {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        if (empty($authHeader) || !str_starts_with($authHeader, 'Bearer ')) {
            Response::error('Missing or invalid Authorization header. Expected format: Bearer <token>', 401);
        }
        $token = substr($authHeader, 7);
        $payload = JWT::decode($token);
        if ($payload === null) {
            Response::error('Invalid or expired token. Please log in again.', 401);
        }
        $GLOBALS['currentUser'] = $payload;
        return $payload;
    }
}
