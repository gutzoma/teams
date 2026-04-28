<?php

class EncounterController {

    public static function index(): void {
        $db     = Database::getConnection();
        $where  = [];
        $params = [];

        $week = $_GET['week'] ?? 'current';
        if ($week === 'current') {
            $monday = date('Y-m-d', strtotime('monday this week'));
            $sunday = date('Y-m-d', strtotime('sunday this week'));
            $where[] = 'e.game_date BETWEEN ? AND ?';
            $params[] = $monday . ' 00:00:00';
            $params[] = $sunday . ' 23:59:59';
        }

        if (!empty($_GET['date_from'])) {
            $where[] = 'e.game_date >= ?';
            $params[] = $_GET['date_from'] . ' 00:00:00';
        }
        if (!empty($_GET['date_to'])) {
            $where[] = 'e.game_date <= ?';
            $params[] = $_GET['date_to'] . ' 23:59:59';
        }

        if (!empty($_GET['search'])) {
            $s = '%' . $_GET['search'] . '%';
            $where[] = '(ht.name LIKE ? OR at.name LIKE ? OR e.home_team_name LIKE ? OR e.away_team_name LIKE ?)';
            $params[] = $s; $params[] = $s; $params[] = $s; $params[] = $s;
        }

        if (!empty($_GET['division'])) {
            $where[] = 'e.division = ?';
            $params[] = $_GET['division'];
        }

        if (!empty($_GET['season'])) {
            $where[] = 'e.season = ?';
            $params[] = $_GET['season'];
        }

        // Filter by team (home or away)
        if (!empty($_GET['team_id'])) {
            $where[] = '(e.home_team_id = ? OR e.away_team_id = ?)';
            $params[] = (int)$_GET['team_id'];
            $params[] = (int)$_GET['team_id'];
        }

        if (!empty($_GET['status'])) {
            $where[] = 'e.status = ?';
            $params[] = $_GET['status'];
        }

        if (!empty($_GET['sport'])) {
            $where[] = 'e.sport = ?';
            $params[] = $_GET['sport'];
        }

        $whereSQL = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $sql = "SELECT e.*,
                    ht.name AS home_name, ht.logo AS home_logo, ht.primary_color AS home_color, ht.slug AS home_slug,
                    at.name AS away_name, at.logo AS away_logo, at.primary_color AS away_color, at.slug AS away_slug
                FROM encounters e
                LEFT JOIN teams ht ON e.home_team_id = ht.id
                LEFT JOIN teams at ON e.away_team_id = at.id
                $whereSQL
                ORDER BY e.game_date ASC";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        // Resolve display names without foreach-by-reference to avoid PHP reference bug
        $rows = array_map(function ($r) {
            $r['home_display'] = $r['home_name'] ?? $r['home_team_name'] ?? 'TBD';
            $r['away_display'] = $r['away_name'] ?? $r['away_team_name'] ?? 'TBD';
            return $r;
        }, $rows);

        // Group by division
        $grouped = [];
        foreach ($rows as $r) {
            $div = $r['division'] ?: 'Sin División';
            $grouped[$div][] = $r;
        }

        success(['grouped' => $grouped, 'total' => count($rows)]);
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        if (empty($body['game_date'])) error('La fecha del juego es requerida', 422);

        $db   = Database::getConnection();
        $stmt = $db->prepare(
            'INSERT INTO encounters (home_team_id, away_team_id, home_team_name, away_team_name, division, season, field, field_map_url, game_date, home_score, away_score, status, notes, sport)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
        );
        $stmt->execute([
            $body['home_team_id'] ?? null,
            $body['away_team_id'] ?? null,
            $body['home_team_name'] ?? null,
            $body['away_team_name'] ?? null,
            $body['division']      ?? null,
            $body['season']        ?? null,
            $body['field']         ?? null,
            $body['field_map_url'] ?? null,
            $body['game_date'],
            isset($body['home_score']) && $body['home_score'] !== '' ? (int)$body['home_score'] : null,
            isset($body['away_score']) && $body['away_score'] !== '' ? (int)$body['away_score'] : null,
            $body['status']        ?? 'scheduled',
            $body['notes']         ?? null,
            $body['sport']         ?? 'baseball',
        ]);
        success(['id' => $db->lastInsertId()], 'Encuentro creado', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $allowed = ['home_team_id','away_team_id','home_team_name','away_team_name','division','season','field','field_map_url','game_date','status','notes','sport'];
        $fields  = [];
        $params  = [];

        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) {
                $fields[] = "$f = ?";
                $params[] = $body[$f];
            }
        }

        if (array_key_exists('home_score', $body)) {
            $fields[] = 'home_score = ?';
            $params[] = ($body['home_score'] !== '' && $body['home_score'] !== null) ? (int)$body['home_score'] : null;
        }
        if (array_key_exists('away_score', $body)) {
            $fields[] = 'away_score = ?';
            $params[] = ($body['away_score'] !== '' && $body['away_score'] !== null) ? (int)$body['away_score'] : null;
        }

        if (empty($fields)) error('Sin campos para actualizar', 422);
        $params[] = $id;
        $db->prepare('UPDATE encounters SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        success(null, 'Encuentro actualizado');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db   = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM encounters WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Encuentro no encontrado', 404);
        success(null, 'Encuentro eliminado');
    }

    public static function updateCsv(): void {
        requireAuth();
        if (empty($_FILES['csv'])) error('No se envió archivo CSV', 422);

        $file = $_FILES['csv']['tmp_name'];
        if (!is_readable($file)) error('No se pudo leer el archivo', 500);

        $handle = fopen($file, 'r');
        $header = fgetcsv($handle);
        if (!$header) error('CSV vacío o sin encabezados', 422);

        $header = array_map(fn($h) => strtolower(str_replace([' ','-'], '_', trim($h))), $header);

        $db      = Database::getConnection();
        $updated = 0;
        $errors  = [];
        $row     = 1;

        $statusMap = [
            'completado' => 'completed', 'completed'  => 'completed',
            'programado' => 'scheduled', 'scheduled'  => 'scheduled',
            'pospuesto'  => 'postponed', 'postponed'  => 'postponed',
            'cancelado'  => 'cancelled', 'cancelled'  => 'cancelled',
        ];

        while (($data = fgetcsv($handle)) !== false) {
            $row++;
            if (count(array_filter($data, fn($v) => trim($v) !== '')) === 0) continue;

            $record = array_combine($header, array_pad($data, count($header), ''));
            if (!$record) { $errors[] = "Fila $row: columnas no coinciden"; continue; }

            // --- Resolve encounter ID ---
            $id = !empty(trim($record['id'] ?? '')) ? (int)$record['id'] : null;

            if (!$id) {
                $homeName = trim($record['home_team'] ?? $record['equipo_local'] ?? '');
                $gameDate = trim($record['game_date'] ?? $record['fecha'] ?? '');

                if (!$homeName || !$gameDate) {
                    $errors[] = "Fila $row: necesita columna 'id' o ('home_team' + 'game_date')";
                    continue;
                }

                $dateOnly  = substr($gameDate, 0, 10);
                $nameLike  = '%' . strtolower($homeName) . '%';
                $stmt = $db->prepare("
                    SELECT e.id FROM encounters e
                    LEFT JOIN teams ht ON e.home_team_id = ht.id
                    WHERE DATE(e.game_date) = ?
                      AND (LOWER(ht.name) LIKE ? OR LOWER(e.home_team_name) LIKE ?)
                    LIMIT 1
                ");
                $stmt->execute([$dateOnly, $nameLike, $nameLike]);
                $enc = $stmt->fetch();

                if (!$enc) {
                    $errors[] = "Fila $row: no encontrado (\"$homeName\", $gameDate)";
                    continue;
                }
                $id = (int)$enc['id'];
            }

            // --- Build SET clause ---
            $fields = [];
            $params = [];

            $hs  = trim($record['home_score']      ?? $record['marcador_local']      ?? '');
            $as_ = trim($record['away_score']       ?? $record['marcador_visitante']  ?? '');
            if ($hs  !== '') { $fields[] = 'home_score = ?'; $params[] = (int)$hs;  }
            if ($as_ !== '') { $fields[] = 'away_score = ?'; $params[] = (int)$as_; }

            $rawStatus = strtolower(trim($record['status'] ?? $record['estado'] ?? ''));
            if ($rawStatus !== '' && isset($statusMap[$rawStatus])) {
                $fields[] = 'status = ?';
                $params[] = $statusMap[$rawStatus];
            }

            $notes = trim($record['notes'] ?? $record['notas'] ?? '');
            if ($notes !== '') { $fields[] = 'notes = ?'; $params[] = $notes; }

            if (empty($fields)) {
                $errors[] = "Fila $row (id=$id): sin campos para actualizar";
                continue;
            }

            $params[] = $id;
            $db->prepare('UPDATE encounters SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
            $updated++;
        }
        fclose($handle);

        success(['updated' => $updated, 'errors' => $errors], "$updated encuentros actualizados");
    }

    public static function importCsv(): void {
        requireAuth();
        if (empty($_FILES['csv'])) error('No se envió archivo CSV', 422);

        $file = $_FILES['csv']['tmp_name'];
        if (!is_readable($file)) error('No se pudo leer el archivo', 500);

        $handle = fopen($file, 'r');
        $header = fgetcsv($handle);
        if (!$header) error('CSV vacío o sin encabezados', 422);

        $header = array_map(fn($h) => strtolower(str_replace([' ','-'], '_', trim($h))), $header);

        $sport = in_array($_POST['sport'] ?? '', ['baseball','softball'])
            ? $_POST['sport']
            : 'baseball';

        $db       = Database::getConnection();
        $inserted = 0;
        $errors   = [];

        $teamsStmt = $db->query('SELECT id, name FROM teams');
        $teamMap   = [];
        foreach ($teamsStmt->fetchAll() as $t) {
            $teamMap[strtolower($t['name'])] = $t['id'];
        }

        $row = 1;
        while (($data = fgetcsv($handle)) !== false) {
            $row++;
            if (count($data) < 3) { $errors[] = "Fila $row: datos insuficientes"; continue; }

            $record = array_combine($header, array_pad($data, count($header), ''));
            if (!$record) { $errors[] = "Fila $row: columnas no coinciden"; continue; }

            $gameDate = trim($record['game_date'] ?? $record['fecha'] ?? '');
            if (!$gameDate) { $errors[] = "Fila $row: sin fecha"; continue; }

            $homeName = trim($record['home_team'] ?? $record['equipo_local'] ?? '');
            $awayName = trim($record['away_team'] ?? $record['equipo_visitante'] ?? '');
            $homeId   = $teamMap[strtolower($homeName)] ?? null;
            $awayId   = $teamMap[strtolower($awayName)] ?? null;

            try {
                $rowSport = trim($record['sport'] ?? '');
                $rowSport = in_array($rowSport, ['baseball','softball']) ? $rowSport : $sport;

                $db->prepare(
                    'INSERT INTO encounters (home_team_id, away_team_id, home_team_name, away_team_name, division, season, field, field_map_url, game_date, status, sport)
                     VALUES (?,?,?,?,?,?,?,?,?,?,?)'
                )->execute([
                    $homeId,
                    $awayId,
                    $homeName ?: null,
                    $awayName ?: null,
                    trim($record['division'] ?? ''),
                    trim($record['season'] ?? $record['temporada'] ?? '') ?: null,
                    trim($record['field'] ?? $record['campo'] ?? ''),
                    trim($record['field_map_url'] ?? $record['url_mapa'] ?? '') ?: null,
                    $gameDate,
                    'scheduled',
                    $rowSport,
                ]);
                $inserted++;
            } catch (Exception $e) {
                $errors[] = "Fila $row: " . $e->getMessage();
            }
        }
        fclose($handle);

        success(['inserted' => $inserted, 'errors' => $errors], "$inserted encuentros importados");
    }
}
