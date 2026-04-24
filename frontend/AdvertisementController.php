<?php

class AdvertisementController {
    public static function index(): void {
        $db = Database::getConnection();
        $conditions = [];
        $params = [];

        // team_id filter:
        //   'global'         → only ads with team_id IS NULL
        //   numeric          → ads for that team; pass include_global=1 to also include global ads
        //   not provided     → all ads (admin use)
        if (isset($_GET['team_id'])) {
            if ($_GET['team_id'] === 'global') {
                $conditions[] = 'team_id IS NULL';
            } elseif (is_numeric($_GET['team_id'])) {
                $tid = (int)$_GET['team_id'];
                if (!empty($_GET['include_global'])) {
                    $conditions[] = '(team_id = ? OR team_id IS NULL)';
                    $params[] = $tid;
                } else {
                    $conditions[] = 'team_id = ?';
                    $params[] = $tid;
                }
            }
        }

        if (isset($_GET['type']) && in_array($_GET['type'], ['popup', 'banner'], true)) {
            $conditions[] = 'type = ?';
            $params[] = $_GET['type'];
        }

        // Public requests only see active ads; authenticated requests see all
        $isAuthenticated = false;
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if ($authHeader && preg_match('/Bearer\s+(.+)/', $authHeader, $matches)) {
            $decoded = JWT::decode($matches[1]);
            if ($decoded !== null) $isAuthenticated = true;
        }

        if (!$isAuthenticated) {
            $conditions[] = 'active = 1';
        }

        $where = !empty($conditions) ? 'WHERE ' . implode(' AND ', $conditions) : '';
        $stmt = $db->prepare("SELECT * FROM advertisements $where ORDER BY sort_order ASC, id ASC");
        $stmt->execute($params);
        success($stmt->fetchAll());
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        $db = Database::getConnection();

        if (empty($body['type']) || !in_array($body['type'], ['popup', 'banner'], true)) {
            error('El tipo debe ser popup o banner', 422);
        }

        // team_id can be null for global ads
        $teamId = (isset($body['team_id']) && $body['team_id'] !== '' && $body['team_id'] !== null)
            ? (int)$body['team_id']
            : null;

        $stmt = $db->prepare(
            'INSERT INTO advertisements (team_id, type, text, image, image_mobile, link, active, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $teamId,
            $body['type'],
            $body['text'] ?? null,
            $body['image'] ?? null,
            $body['image_mobile'] ?? null,
            $body['link'] ?? null,
            isset($body['active']) ? (int)$body['active'] : 1,
            (int)($body['sort_order'] ?? 0),
        ]);

        success(['id' => (int)$db->lastInsertId()], 'Publicidad creada', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db = Database::getConnection();

        $allowed = ['type', 'text', 'image', 'image_mobile', 'link', 'active', 'sort_order'];
        $fields = [];
        $params = [];

        // Handle team_id separately since it can be set to NULL
        if (array_key_exists('team_id', $body)) {
            $fields[] = 'team_id = ?';
            $params[] = ($body['team_id'] !== '' && $body['team_id'] !== null) ? (int)$body['team_id'] : null;
        }

        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) {
                $fields[] = "{$f} = ?";
                $params[] = $body[$f];
            }
        }

        if (empty($fields)) { success(null, 'Sin cambios'); return; }

        $params[] = $id;
        $db->prepare('UPDATE advertisements SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        success(null, 'Publicidad actualizada');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM advertisements WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('No encontrado', 404);
        success(null, 'Publicidad eliminada');
    }
}
