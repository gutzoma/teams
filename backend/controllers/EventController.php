<?php

class EventController {
    public static function index(): void {
        $db     = Database::getConnection();
        $upcoming = $_GET['upcoming'] ?? null;
        $where  = ['e.active = 1'];
        $params = [];

        if ($upcoming) { $where[] = 'e.event_date >= NOW()'; }

        $stmt = $db->prepare(
            "SELECT e.*,
                    t1.name AS home_team_name, t1.primary_color AS home_color, t1.logo AS home_logo,
                    t2.name AS away_team_name, t2.primary_color AS away_color, t2.logo AS away_logo
             FROM events e
             LEFT JOIN teams t1 ON e.home_team_id = t1.id
             LEFT JOIN teams t2 ON e.away_team_id = t2.id
             WHERE " . implode(' AND ', $where) . "
             ORDER BY e.event_date ASC"
        );
        $stmt->execute($params);
        success($stmt->fetchAll());
    }

    public static function show(int $id): void {
        $db   = Database::getConnection();
        $stmt = $db->prepare(
            'SELECT e.*,
                    t1.name AS home_team_name, t1.primary_color AS home_color,
                    t2.name AS away_team_name, t2.primary_color AS away_color
             FROM events e
             LEFT JOIN teams t1 ON e.home_team_id = t1.id
             LEFT JOIN teams t2 ON e.away_team_id = t2.id
             WHERE e.id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $event = $stmt->fetch();
        if (!$event) error('Evento no encontrado', 404);
        success($event);
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        if (empty($body['title']) || empty($body['event_date'])) {
            error('Título y fecha son requeridos', 422);
        }

        $db   = Database::getConnection();
        $stmt = $db->prepare(
            'INSERT INTO events (title, description, event_date, location, home_team_id, away_team_id, event_type, image, active)
             VALUES (?,?,?,?,?,?,?,?,?)'
        );
        $stmt->execute([
            $body['title'],
            $body['description'] ?? null,
            $body['event_date'],
            $body['location'] ?? null,
            $body['home_team_id'] ?? null,
            $body['away_team_id'] ?? null,
            $body['event_type'] ?? 'juego',
            $body['image'] ?? null,
            (int)($body['active'] ?? 1),
        ]);
        success(['id' => $db->lastInsertId()], 'Evento creado', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $fields = [];
        $params = [];
        $allowed = ['title', 'description', 'event_date', 'location', 'home_team_id', 'away_team_id', 'event_type', 'image', 'active'];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $fields[] = "{$f} = ?"; $params[] = $body[$f]; }
        }
        if (empty($fields)) error('No hay campos para actualizar', 422);
        $params[] = $id;
        $db->prepare('UPDATE events SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        success(null, 'Evento actualizado');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db   = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM events WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Evento no encontrado', 404);
        success(null, 'Evento eliminado');
    }
}
