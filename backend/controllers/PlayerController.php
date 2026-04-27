<?php

class PlayerController {
    public static function index(): void {
        $db     = Database::getConnection();
        $teamId = $_GET['team_id'] ?? null;
        $where  = ['p.active = 1'];
        $params = [];

        if ($teamId) { $where[] = 'p.team_id = ?'; $params[] = (int)$teamId; }
        if (!empty($_GET['sport'])) { $where[] = 't.sport = ?'; $params[] = $_GET['sport']; }

        $stmt = $db->prepare(
            "SELECT p.*, t.name AS team_name, t.primary_color
             FROM players p
             LEFT JOIN teams t ON p.team_id = t.id
             WHERE " . implode(' AND ', $where) . "
             ORDER BY p.name ASC"
        );
        $stmt->execute($params);
        success($stmt->fetchAll());
    }

    public static function show(int $id): void {
        $db   = Database::getConnection();
        $stmt = $db->prepare(
            'SELECT p.*, t.name AS team_name, t.primary_color, t.secondary_color
             FROM players p LEFT JOIN teams t ON p.team_id = t.id
             WHERE p.id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $player = $stmt->fetch();
        if (!$player) error('Jugador no encontrado', 404);
        if ($player['stats']) $player['stats'] = json_decode($player['stats'], true);
        success($player);
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        if (empty($body['name'])) error('El nombre del jugador es requerido', 422);

        $db   = Database::getConnection();
        $stmt = $db->prepare(
            'INSERT INTO players (team_id, name, nickname, number, position, nationality, birth_date, birth_place, height, weight, bat_side, throw_side, bio, photo, photo_card, ranking, phone, stats)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
        );
        $stats = isset($body['stats']) ? json_encode($body['stats']) : null;
        $stmt->execute([
            $body['team_id'] ?? null,
            $body['name'],
            $body['nickname'] ?? null,
            $body['number'] ?? null,
            $body['position'] ?? null,
            $body['nationality'] ?? null,
            $body['birth_date'] ?? null,
            $body['birth_place'] ?? null,
            $body['height'] ?? null,
            $body['weight'] ?? null,
            $body['bat_side'] ?? 'R',
            $body['throw_side'] ?? 'R',
            $body['bio'] ?? null,
            $body['photo'] ?? null,
            $body['photo_card'] ?? null,
            (int)($body['ranking'] ?? 0),
            $body['phone'] ?? null,
            $stats,
        ]);
        success(['id' => $db->lastInsertId()], 'Jugador creado', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $fields = [];
        $params = [];
        $allowed = ['team_id', 'name', 'nickname', 'number', 'position', 'nationality', 'birth_date', 'birth_place', 'height', 'weight', 'bat_side', 'throw_side', 'bio', 'photo', 'photo_card', 'ranking', 'phone', 'active'];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $fields[] = "{$f} = ?"; $params[] = $body[$f]; }
        }
        if (isset($body['stats'])) {
            $fields[] = 'stats = ?';
            $params[] = json_encode($body['stats']);
        }
        if (empty($fields)) error('No hay campos para actualizar', 422);
        $params[] = $id;
        $db->prepare('UPDATE players SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        success(null, 'Jugador actualizado');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db   = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM players WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Jugador no encontrado', 404);
        success(null, 'Jugador eliminado');
    }
}
