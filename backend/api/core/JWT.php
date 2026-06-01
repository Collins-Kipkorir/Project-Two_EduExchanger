<?php
class JWT {
    private static string $secret = 'eduxchanger-poc-secret-key-change-in-production-2026';
    private static int $expiry = 86400;

    public static function encode(array $payload): string {
        $payload['iat'] = time();
        $payload['exp'] = time() + self::$expiry;
        $header = json_encode(['alg' => 'HS256', 'typ' => 'JWT']);
        $headerEncoded = self::base64UrlEncode($header);
        $payloadEncoded = self::base64UrlEncode(json_encode($payload));
        $signature = hash_hmac('sha256', $headerEncoded . '.' . $payloadEncoded, self::$secret, true);
        $signatureEncoded = self::base64UrlEncode($signature);
        return $headerEncoded . '.' . $payloadEncoded . '.' . $signatureEncoded;
    }

    public static function decode(string $token): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;
        [$headerEncoded, $payloadEncoded, $signatureEncoded] = $parts;
        $expectedSignature = hash_hmac('sha256', $headerEncoded . '.' . $payloadEncoded, self::$secret, true);
        if (!hash_equals(self::base64UrlDecode($signatureEncoded), $expectedSignature)) return null;
        $payload = json_decode(self::base64UrlDecode($payloadEncoded), true);
        if (!$payload) return null;
        if (isset($payload['exp']) && $payload['exp'] < time()) return null;
        return $payload;
    }

    private static function base64UrlEncode(string $data): string {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string {
        $remainder = strlen($data) % 4;
        if ($remainder) $data .= str_repeat('=', 4 - $remainder);
        return base64_decode(strtr($data, '-_', '+/'));
    }
}
