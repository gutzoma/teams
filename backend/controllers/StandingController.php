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

        $sql = "SELECT e.home_team_id, e.away_team_id,
                       e.home_team_name, e.away_team_name,
                       e.home_score, e.away_score,
                       e.status, e.division,
                       ht.name AS home_name, ht.logo AS home_logo, ht.slug AS home_slug,
                       ht.primary_color AS home_color, ht.division AS home_reg_div,
                       at.name AS away_name, at.logo AS away_logo, at.slug AS away_slug,
                       at.primary_color AS away_color, at.division AS away_reg_div
                FROM encounters e
                LEFT JOIN teams ht ON e.home_team_id = ht.id
                LEFT JOIN teams at ON e.away_team_id = at.id
                WHERE " . implode(' AND ', $where);

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $encounters = $stmt->fetchAll();

        // ── helpers ──────────────────────────────────────────────────────────
        $isDescansa = fn($name) =>
            strtolower(trim($name ?? '')) === 'descansa';

        $isPhantom = fn($id, $name) =>
            !$id && !$isDescansa($name) && trim($name ?? '') === '';

        $makeKey = fn($id, $name) =>
            $id ? "id:{$id}" : "n:" . strtolower(trim($name ?? ''));

        // ── accumulator ──────────────────────────────────────────────────────
        $acc = [];

        $ensure = function(
            string $key, $id, string $name, $logo, $slug, $color, string $regDiv,
            bool $phantom = false, string $phantomDiv = ''
        ) use (&$acc) {
            if (!isset($acc[$key])) {
                $acc[$key] = [
                    'team_id'     => $id,
                    'team_name'   => $phantom ? 'Equipo aún no registrado' : ($name ?: '—'),
                    'team_logo'   => $logo,
                    'team_slug'   => $slug,
                    'team_color'  => $color,
                    'reg_div'     => $regDiv,
                    'wins'        => 0,
                    'losses'      => 0,
                    'postponed'   => 0,
                    'no_played'   => 0,
                    'is_phantom'  => $phantom,
                    'phantom_div' => $phantomDiv,
                ];
            }
        };

        // ── process encounters ────────────────────────────────────────────────
        foreach ($encounters as $enc) {
            $encDiv   = $enc['division'] ?: 'Sin División';
            $homeId   = $enc['home_team_id'];
            $awayId   = $enc['away_team_id'];
            $homeName = trim($enc['home_name'] ?? $enc['home_team_name'] ?? '');
            $awayName = trim($enc['away_name'] ?? $enc['away_team_name'] ?? '');

            $homeDesc    = $isDescansa($homeName);
            $awayDesc    = $isDescansa($awayName);
            $homePhantom = $isPhantom($homeId, $homeName);
            $awayPhantom = $isPhantom($awayId, $awayName);

            if (($homeDesc || $homePhantom) && ($awayDesc || $awayPhantom)) continue;
            if ($homeDesc && $awayDesc) continue;

            $homeRegDiv = $enc['home_reg_div'] ?: $encDiv;
            $awayRegDiv = $enc['away_reg_div'] ?: $encDiv;

            $hk = $homeDesc ? null :
                  ($homePhantom ? "phantom:{$encDiv}" : $makeKey($homeId, $homeName));
            $ak = $awayDesc  ? null :
                  ($awayPhantom ? "phantom:{$encDiv}" : $makeKey($awayId, $awayName));

            if ($hk) {
                $ensure($hk, $homeId, $homeName,
                    $enc['home_logo'], $enc['home_slug'], $enc['home_color'],
                    $homePhantom ? $encDiv : $homeRegDiv,
                    $homePhantom, $encDiv);
            }
            if ($ak) {
                $ensure($ak, $awayId, $awayName,
                    $enc['away_logo'], $enc['away_slug'], $enc['away_color'],
                    $awayPhantom ? $encDiv : $awayRegDiv,
                    $awayPhantom, $encDiv);
            }

            if ($enc['status'] === 'postponed') {
                if ($hk) $acc[$hk]['postponed']++;
                if ($ak) $acc[$ak]['postponed']++;
                continue;
            }

            if ($hk) {
                if ($homePhantom) {
                    $acc[$hk]['losses']++;
                } elseif ($awayPhantom || $awayDesc || !$ak) {
                    $acc[$hk]['wins']++;
                } else {
                    $hs = (int)$enc['home_score'];
                    $as = (int)$enc['away_score'];
                    if ($hs > $as)      $acc[$hk]['wins']++;
                    elseif ($hs < $as)  $acc[$hk]['losses']++;
                }
            }
            if ($ak) {
                if ($awayPhantom) {
                    $acc[$ak]['losses']++;
                } elseif ($homePhantom || $homeDesc || !$hk) {
                    $acc[$ak]['wins']++;
                } else {
                    $hs = (int)$enc['home_score'];
                    $as = (int)$enc['away_score'];
                    if ($as > $hs)      $acc[$ak]['wins']++;
                    elseif ($as < $hs)  $acc[$ak]['losses']++;
                }
            }
        }

        // ── equalize game counts per division ─────────────────────────────────
        // Find max scheduled games (W + L + postponed) among real teams per division.
        $divMax = [];
        foreach ($acc as $team) {
            if ($team['is_phantom']) continue;
            $div   = $team['reg_div'] ?: 'Sin División';
            $total = $team['wins'] + $team['losses'] + $team['postponed'];
            if (!isset($divMax[$div]) || $total > $divMax[$div]) {
                $divMax[$div] = $total;
            }
        }

        // Pad each real team that has fewer games than the division maximum.
        foreach ($acc as &$team) {
            if ($team['is_phantom']) continue;
            $div   = $team['reg_div'] ?: 'Sin División';
            $total = $team['wins'] + $team['losses'] + $team['postponed'];
            $diff  = max(0, ($divMax[$div] ?? $total) - $total);
            if ($diff > 0) {
                $team['losses']   += $diff;
                $team['no_played'] = $diff;
            }
        }
        unset($team);

        // ── build output ──────────────────────────────────────────────────────
        $divFilter = trim($_GET['division'] ?? '');
        $grouped   = [];
        $divisions = [];

        foreach ($acc as $team) {
            $pDiv = $team['is_phantom']
                ? ($team['phantom_div'] ?: 'Sin División')
                : ($team['reg_div']    ?: 'Sin División');

            if ($divFilter !== '' && $pDiv !== $divFilter) continue;

            $played = $team['wins'] + $team['losses'];
            $pct    = $played > 0 ? round($team['wins'] / $played, 3) : 0.0;

            $grouped[$pDiv][] = [
                'team_id'    => $team['team_id'],
                'team_name'  => $team['team_name'],
                'team_logo'  => $team['team_logo'],
                'team_slug'  => $team['team_slug'],
                'team_color' => $team['team_color'],
                'division'   => $pDiv,
                'wins'       => $team['wins'],
                'losses'     => $team['losses'],
                'postponed'  => $team['postponed'],
                'no_played'  => $team['no_played'],
                'played'     => $played,
                'pct'        => $pct,
                'is_phantom' => $team['is_phantom'],
            ];

            if (!in_array($pDiv, $divisions)) $divisions[] = $pDiv;
        }

        sort($divisions);
        foreach ($grouped as &$list) {
            usort($list, function($a, $b) {
                if ($a['is_phantom'] !== $b['is_phantom'])
                    return $a['is_phantom'] ? 1 : -1;
                return $b['pct'] <=> $a['pct'] ?: $b['wins'] <=> $a['wins'];
            });
        }

        success(['grouped' => $grouped, 'divisions' => $divisions]);
    }
}
