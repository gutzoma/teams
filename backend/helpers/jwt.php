<?php

class JWT {
    private static function getSecret(): string {
        return $_ENV['JWT_SECRET'] ?? getenv('JWT_SECRET') ?? 'fallback_secret_key';
    }

    public static function encode(array $payload): string {
        $header  = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $payload = base64_encode(json_encode($payload));
        $sig     = base64_encode(hash_hmac('sha256', "{$header}.{$payload}", self::getSecret(), true));
        return "{$header}.{$payload}.{$sig}";
    }

    public static function decode(string $token): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;

        [$header, $payload, $sig] = $parts;
        $expected = base64_encode(hash_hmac('sha256', "{$header}.{$payload}", self::getSecret(), true));

        if (!hash_equals($expected, $sig)) return null;

        $data = json_decode(base64_decode($payload), true);
        if (!$data) return null;

        if (isset($data['exp']) && $data['exp'] < time()) return null;

        return $data;
    }

    public static function generate(array $user): string {
        return self::encode([
            'sub'  => $user['id'],
            'user' => $user['username'],
            'role' => $user['role'],
            'iat'  => time(),
            'exp'  => time() + (60 * 60 * 24 * 7), // 7 days
        ]);
    }
}
