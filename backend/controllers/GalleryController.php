<?php

class GalleryController {
    public static function index(): void {
        $teamId = $_GET['team_id'] ?? null;
        if (!$teamId) error('team_id es requerido', 422);
        $db   = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM team_gallery WHERE team_id = ? ORDER BY sort_order ASC, id ASC');
        $stmt->execute([(int)$teamId]);
        success($stmt->fetchAll());
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        if (empty($body['team_id']) || empty($body['image'])) error('team_id e image son requeridos', 422);
        $db = Database::getConnection();
        $db->prepare('INSERT INTO team_gallery (team_id, image, caption, sort_order) VALUES (?,?,?,?)')
           ->execute([(int)$body['team_id'], $body['image'], $body['caption'] ?? null, (int)($body['sort_order'] ?? 0)]);
        success(['id' => (int)$db->lastInsertId()], 'Foto agregada', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body    = getBody();
        $db      = Database::getConnection();
        $allowed = ['image', 'caption', 'sort_order'];
        $fields  = $params = [];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $fields[] = "$f = ?"; $params[] = $body[$f]; }
        }
        if (empty($fields)) error('No hay campos para actualizar', 422);
        $params[] = $id;
        $db->prepare('UPDATE team_gallery SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        success(null, 'Foto actualizada');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db   = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM team_gallery WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Foto no encontrada', 404);
        success(null, 'Foto eliminada');
    }
}
