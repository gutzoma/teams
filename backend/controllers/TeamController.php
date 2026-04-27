<?php

class TeamController {
    public static function index(): void {
        $db     = Database::getConnection();
        $where  = [];
        $params = [];
        if (!empty($_GET['sport'])) {
            $where[] = 'sport = ?';
            $params[] = $_GET['sport'];
        }
        $sql  = 'SELECT * FROM teams' . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY name ASC';
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $teams = $stmt->fetchAll();

        foreach ($teams as &$team) {
            $vStmt = $db->prepare('SELECT * FROM venues WHERE team_id = ? LIMIT 1');
            $vStmt->execute([$team['id']]);
            $team['venue'] = $vStmt->fetch() ?: null;
        }
        success($teams);
    }

    private static function loadTeamData(array $team, PDO $db): array {
        $vStmt = $db->prepare('SELECT * FROM venues WHERE team_id = ? LIMIT 1');
        $vStmt->execute([$team['id']]);
        $venue = $vStmt->fetch() ?: null;
        $team['venue']  = $venue;
        $team['venues'] = $venue ? [$venue] : [];

        $pStmt = $db->prepare('SELECT * FROM players WHERE team_id = ? AND active = 1 ORDER BY number ASC');
        $pStmt->execute([$team['id']]);
        $team['players'] = $pStmt->fetchAll();

        $gStmt = $db->prepare('SELECT * FROM team_gallery WHERE team_id = ? ORDER BY sort_order ASC, id ASC');
        $gStmt->execute([$team['id']]);
        $team['gallery'] = $gStmt->fetchAll();

        return $team;
    }

    public static function show(int $id): void {
        $db   = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM teams WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $team = $stmt->fetch();
        if (!$team) error('Equipo no encontrado', 404);
        success(self::loadTeamData($team, $db));
    }

    public static function showBySlug(string $slug): void {
        $db   = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM teams WHERE slug = ? LIMIT 1');
        $stmt->execute([$slug]);
        $team = $stmt->fetch();
        if (!$team) error('Equipo no encontrado', 404);
        success(self::loadTeamData($team, $db));
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        if (empty($body['name'])) error('El nombre del equipo es requerido', 422);

        $db   = Database::getConnection();
        $slug = slugify($body['name']);

        $stmt = $db->prepare(
            'INSERT INTO teams (name, slug, city, country, league, division, founded_year, description, logo, primary_color, secondary_color, championships, og_image, manager, phone1, phone2, sport)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
        );
        $stmt->execute([
            $body['name'],
            $slug,
            $body['city'] ?? null,
            $body['country'] ?? null,
            $body['league'] ?? null,
            $body['division'] ?? null,
            $body['founded_year'] ?? null,
            $body['description'] ?? null,
            $body['logo'] ?? null,
            $body['primary_color'] ?? '#003087',
            $body['secondary_color'] ?? '#FFFFFF',
            (int)($body['championships'] ?? 0),
            $body['og_image'] ?? null,
            $body['manager'] ?? null,
            $body['phone1'] ?? null,
            $body['phone2'] ?? null,
            $body['sport'] ?? 'baseball',
        ]);
        $teamId = (int)$db->lastInsertId();

        // Save venue if provided
        if (!empty($body['venue'])) {
            $v = $body['venue'];
            $db->prepare(
                'INSERT INTO venues (team_id, name, city, country, capacity, surface, opened_year, description, image, map_url)
                 VALUES (?,?,?,?,?,?,?,?,?,?)'
            )->execute([
                $teamId,
                $v['name'] ?? '',
                $v['city'] ?? null,
                $v['country'] ?? null,
                $v['capacity'] ?? null,
                $v['surface'] ?? 'natural',
                $v['opened_year'] ?? null,
                $v['description'] ?? null,
                $v['image'] ?? null,
                $v['map_url'] ?? null,
            ]);
        }

        success(['id' => $teamId, 'slug' => $slug], 'Equipo creado', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $fields = [];
        $params = [];
        $allowed = ['name', 'city', 'country', 'league', 'division', 'founded_year', 'description', 'logo', 'primary_color', 'secondary_color', 'championships', 'featured', 'live_url', 'og_image', 'manager', 'phone1', 'phone2', 'sport'];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $fields[] = "{$f} = ?"; $params[] = $body[$f]; }
        }
        if (!empty($body['name'])) {
            $fields[] = 'slug = ?';
            $params[] = slugify($body['name']);
        }

        if (!empty($fields)) {
            $params[] = $id;
            $db->prepare('UPDATE teams SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        }

        // Update or insert venue
        if (!empty($body['venue'])) {
            $v = $body['venue'];
            $exists = $db->prepare('SELECT id FROM venues WHERE team_id = ?');
            $exists->execute([$id]);
            $venue = $exists->fetch();

            if ($venue) {
                $db->prepare(
                    'UPDATE venues SET name=?, city=?, country=?, capacity=?, surface=?, opened_year=?, description=?, image=?, map_url=? WHERE team_id=?'
                )->execute([
                    $v['name'] ?? '',
                    $v['city'] ?? null,
                    $v['country'] ?? null,
                    $v['capacity'] ?? null,
                    $v['surface'] ?? 'natural',
                    $v['opened_year'] ?? null,
                    $v['description'] ?? null,
                    $v['image'] ?? null,
                    $v['map_url'] ?? null,
                    $id,
                ]);
            } else {
                $db->prepare(
                    'INSERT INTO venues (team_id, name, city, country, capacity, surface, opened_year, description, image, map_url) VALUES (?,?,?,?,?,?,?,?,?,?)'
                )->execute([
                    $id,
                    $v['name'] ?? '',
                    $v['city'] ?? null,
                    $v['country'] ?? null,
                    $v['capacity'] ?? null,
                    $v['surface'] ?? 'natural',
                    $v['opened_year'] ?? null,
                    $v['description'] ?? null,
                    $v['image'] ?? null,
                    $v['map_url'] ?? null,
                ]);
            }
        }

        success(null, 'Equipo actualizado');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db   = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM teams WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Equipo no encontrado', 404);
        success(null, 'Equipo eliminado');
    }
}
