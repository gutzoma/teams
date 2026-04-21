<?php

class BannerController {
    public static function index(): void {
        $db       = Database::getConnection();
        $position = $_GET['position'] ?? null;
        $where    = ['active = 1'];
        $params   = [];

        if ($position) { $where[] = 'position = ?'; $params[] = $position; }

        $stmt = $db->prepare('SELECT * FROM banners WHERE ' . implode(' AND ', $where) . ' ORDER BY sort_order ASC');
        $stmt->execute($params);
        success($stmt->fetchAll());
    }

    public static function show(int $id): void {
        $db   = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM banners WHERE id = ?');
        $stmt->execute([$id]);
        $banner = $stmt->fetch();
        if (!$banner) error('Banner no encontrado', 404);
        success($banner);
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        if (empty($body['title'])) error('El título es requerido', 422);

        $db   = Database::getConnection();
        $stmt = $db->prepare(
            'INSERT INTO banners (title, subtitle, image, link, position, active, sort_order) VALUES (?,?,?,?,?,?,?)'
        );
        $stmt->execute([
            $body['title'],
            $body['subtitle'] ?? null,
            $body['image'] ?? null,
            $body['link'] ?? null,
            $body['position'] ?? 'hero',
            (int)($body['active'] ?? 1),
            (int)($body['sort_order'] ?? 0),
        ]);
        success(['id' => $db->lastInsertId()], 'Banner creado', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $fields = [];
        $params = [];
        foreach (['title', 'subtitle', 'image', 'link', 'position', 'active', 'sort_order'] as $f) {
            if (array_key_exists($f, $body)) { $fields[] = "{$f} = ?"; $params[] = $body[$f]; }
        }
        if (empty($fields)) error('No hay campos para actualizar', 422);
        $params[] = $id;
        $db->prepare('UPDATE banners SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        success(null, 'Banner actualizado');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db   = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM banners WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Banner no encontrado', 404);
        success(null, 'Banner eliminado');
    }
}
