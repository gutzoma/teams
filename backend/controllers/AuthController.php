<?php

class AuthController {
    public static function login(): void {
        $body = getBody();
        $email    = trim($body['email'] ?? '');
        $password = $body['password'] ?? '';

        if (!$email || !$password) {
            error('Email y contraseña son requeridos', 422);
        }

        $db   = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1');
        $stmt->execute([$email, $email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            error('Credenciales inválidas', 401);
        }

        $token = JWT::generate($user);
        success([
            'token' => $token,
            'user'  => [
                'id'       => $user['id'],
                'username' => $user['username'],
                'email'    => $user['email'],
                'role'     => $user['role'],
            ],
        ], 'Login exitoso');
    }

    public static function logout(): void {
        success(null, 'Sesión cerrada');
    }

    public static function me(): void {
        $payload = requireAuth();
        $db      = Database::getConnection();
        $stmt    = $db->prepare('SELECT id, username, email, role, created_at FROM users WHERE id = ?');
        $stmt->execute([$payload['sub']]);
        $user = $stmt->fetch();
        if (!$user) error('Usuario no encontrado', 404);
        success($user);
    }
}
