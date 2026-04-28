<?php

class StandingController {

    public static function index(): void {
        $db     = Database::getConnection();
        $where  = ["e.status IN ('completed', 'postponed')"];
        $params = [];

        if (!empty($_GET['sport'])) {
            $where[] = 'e.sport = ?';
            $params[] = $_GET['sport'];
        }
        if (!empty($_GET['season'])) {
            $where[] = 'e.season = ?';
            $params[] = $_GET['season'];
        }
        if (!empty($_GET['division'])) {
            $where[] = 'e.division = ?';
            $params[] = $_GET['division'];
        }

        $whereSQL = 'WHERE ' . implode(' AND ', $where);

        $sql = "SELECT e.home_team_id, e.away_team_id,
                       e.home_team_name, e.away_team_name,
                       e.home_score, e.away_score,
                       e.status, e.division,
                       ht.name AS home_name, ht.logo AS home_logo, ht.slug AS home_slug, ht.primary_color AS home_color,
                       at.name AS away_name, at.logo AS away_logo, at.slug AS away_slug, at.primary_color AS away_color
                FROM encounters e
                LEFT JOIN teams ht ON e.home_team_id = ht.id
                LEFT JOIN teams at ON e.away_team_id = at.id
                $whereSQL";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $encounters = $stmt->fetchAll();

        $teams = [];

        $key = fn($div, $id, $name) =>
            $div . '||' . ($id ?: 'n:' . strtolower(trim($name ?? '')));

        $ensure = function($k, $div, $id, $name, $logo, $slug, $color) use (&$teams) {
            if (!isset($teams[$k])) {
                $teams[$k] = [
                    'team_id'    => $id,
                    'team_name'  => $name ?: '—',
                    'team_logo'  => $logo,
                    'team_slug'  => $slug,
                    'team_color' => $color,
                    'division'   => $div,
                    'wins'       => 0,
                    'losses'     => 0,
                    'postponed'  => 0,
                ];
            }
        };

        foreach ($encounters as $enc) {
            $div      = $enc['division'] ?: 'Sin División';
            $homeId   = $enc['home_team_id'];
            $awayId   = $enc['away_team_id'];
            $homeName = $enc['home_name'] ?? $enc['home_team_name'] ?? '';
            $awayName = $enc['away_name'] ?? $enc['away_team_name'] ?? '';

            if (!$homeId && !trim($homeName)) continue;
            $isDescansa = strtolower(trim($awayName)) === 'descansa';

            $hk = $key($div, $homeId, $homeName);
            $ensure($hk, $div, $homeId, $homeName, $enc['home_logo'], $enc['home_slug'], $enc['home_color']);

            if ($enc['status'] === 'postponed') {
                $teams[$hk]['postponed']++;
                if (!$isDescansa && ($awayId || trim($awayName))) {
                    $ak = $key($div, $awayId, $awayName);
                    $ensure($ak, $div, $awayId, $awayName, $enc['away_logo'], $enc['away_slug'], $enc['away_color']);
                    $teams[$ak]['postponed']++;
                }
                continue;
            }

            // completed
            if ($isDescansa || (!$awayId && !trim($awayName))) continue;

            $ak = $key($div, $awayId, $awayName);
            $ensure($ak, $div, $awayId, $awayName, $enc['away_logo'], $enc['away_slug'], $enc['away_color']);

            $hs = (int)$enc['home_score'];
            $as = (int)$enc['away_score'];

            if ($hs > $as) {
                $teams[$hk]['wins']++;
                $teams[$ak]['losses']++;
            } elseif ($as > $hs) {
                $teams[$ak]['wins']++;
                $teams[$hk]['losses']++;
            }
        }

        // Compute played + pct
        $rows = array_map(function($t) {
            $played    = $t['wins'] + $t['losses'];
            $t['played'] = $played;
            $t['pct']    = $played > 0 ? round($t['wins'] / $played, 3) : 0.0;
            return $t;
        }, array_values($teams));

        // Group and sort
        $grouped   = [];
        $divisions = [];
        foreach ($rows as $r) {
            $div = $r['division'];
            $grouped[$div][] = $r;
            if (!in_array($div, $divisions)) $divisions[] = $div;
        }
        sort($divisions);
        foreach ($grouped as &$list) {
            usort($list, fn($a, $b) => $b['pct'] <=> $a['pct'] ?: $b['wins'] <=> $a['wins']);
        }

        success(['grouped' => $grouped, 'divisions' => $divisions]);
    }
}
