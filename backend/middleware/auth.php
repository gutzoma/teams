<?php

function requireAuth(): array {
    $headers = getallheaders();
    $auth = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    if (!str_starts_with($auth, 'Bearer ')) {
        error('No autorizado', 401);
    }

    $token = substr($auth, 7);
    $payload = JWT::decode($token);

    if (!$payload) {
        error('Token inválido o expirado', 401);
    }

    return $payload;
}

function requireAdmin(): array {
    $payload = requireAuth();
    if ($payload['role'] !== 'admin') {
        error('Acceso denegado - solo administradores', 403);
    }
    return $payload;
}
