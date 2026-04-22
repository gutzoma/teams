<?php

class SettingsController {
    public static function index(): void {
        $db   = Database::getConnection();
        $stmt = $db->query('SELECT setting_key, setting_value FROM settings');
        $result = [];
        foreach ($stmt->fetchAll() as $row) {
            $result[$row['setting_key']] = $row['setting_value'];
        }
        success($result);
    }

    public static function update(): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $stmt = $db->prepare(
            'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
        );
        foreach ($body as $key => $value) {
            if (is_string($key) && $key !== '') {
                $stmt->execute([$key, $value]);
            }
        }

        success(null, 'Configuración guardada');
    }
}
