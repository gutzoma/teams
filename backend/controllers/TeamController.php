<?php

class TeamController {
    public static function index(): void {
        $db   = Database::getConnection();
        $stmt = $db->query('SELECT * FROM teams ORDER BY name ASC');
        $teams = $stmt->fetchAll();

        foreach ($teams as &$team) {
            $vStmt = $db->prepare('SELECT * FROM venues WHERE team_id = ? LIMIT 1');
            $vStmt->execute([$team['id']]);
            $team['venue'] = $vStmt->fetch() ?: null;
        }
        success($teams);
    }

    public static function show(int $id): void {
        $db   = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM teams WHERE id = ? OR slug = ? LIMIT 1');
        $stmt->execute([$id, (string)$id]);
        $team = $stmt->fetch();
        if (!$team) error('Equipo no encontrado', 404);

        // Load venue
        $vStmt = $db->prepare('SELECT * FROM venues WHERE team_id = ?');
        $vStmt->execute([$team['id']]);
        $team['venues'] = $vStmt->fetchAll();

        // Load players
        $pStmt = $db->prepare('SELECT * FROM players WHERE team_id = ? AND active = 1 ORDER BY number ASC');
        $pStmt->execute([$team['id']]);
        $team['players'] = $pStmt->fetchAll();

        success($team);
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        if (empty($body['name'])) error('El nombre del equipo es requerido', 422);

        $db   = Database::getConnection();
        $slug = slugify($body['name']);

        $stmt = $db->prepare(
            'INSERT INTO teams (name, slug, city, country, league, division, founded_year, description, logo, primary_color, secondary_color, championships)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?)'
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
        $allowed = ['name', 'city', 'country', 'league', 'division', 'founded_year', 'description', 'logo', 'primary_color', 'secondary_color', 'championships', 'featured'];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $fields[] = "{$f} = ?"; $params[] = $body[$f]; }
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
