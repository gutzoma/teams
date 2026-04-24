<?php
// Social-crawler OG meta renderer.
// Called internally by nginx when a known bot visits a team page (/:slug).
// Regular browsers never reach this file — they get the React SPA.
// TEAM_SLUG = nginx fastcgi param; slug = Apache .htaccess query string
$slug = $_SERVER['TEAM_SLUG'] ?? $_GET['slug'] ?? '';

$title       = 'SoloBeis - El Béisbol en Tu Idioma';
$description = 'Noticias, equipos, jugadores y eventos del mundo del béisbol.';
$image       = 'https://solobeis.com/logosb.png';
$canonical   = 'https://solobeis.com/' . $slug;
$web   = 'https://solobeis.com';

$debug = isset($_GET['debug']) && $_GET['debug'] === '1';
$debugLog = [];

if ($slug !== '') {
    try {
        $host = getenv('DB_HOST') ?: 'localhost';
        $name = getenv('DB_NAME') ?: 'u337598404_sbdb';
        $user = getenv('DB_USER') ?: 'u337598404_sbdbperfiles';
        $pass = getenv('DB_PASS') ?: '0m4r0m4rSbDb#';

        if ($debug) $debugLog[] = "DB: host=$host db=$name user=$user";

        $pdo  = new PDO("mysql:host=$host;dbname=$name;charset=utf8mb4", $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        ]);

        if ($debug) $debugLog[] = "DB connection OK";

        $stmt = $pdo->prepare('SELECT name, description, logo, og_image FROM teams WHERE slug = ? LIMIT 1');
        $stmt->execute([$slug]);
        $team = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($team) {
            $title       = $team['name'] . ' | SoloBeis';
            $description = $team['description']
                ? $team['description']
                : "Información, jugadores y estadísticas de {$team['name']} en SoloBeis.";
            // og_image tiene prioridad; si no hay, usa el logo
            if ($team['og_image'])  $image = $team['og_image'];
            elseif ($team['logo'])  $image = $team['logo'];
            if ($debug) $debugLog[] = "Team found: " . $team['name'] . " | image: $image";
        } else {
            if ($debug) $debugLog[] = "No team found for slug: $slug";
        }
    } catch (Exception $e) {
        if ($debug) $debugLog[] = "DB ERROR: " . $e->getMessage();
    }
} else {
    if ($debug) $debugLog[] = "No slug provided";
}

if ($debug) {
    header('Content-Type: text/plain; charset=UTF-8');
    echo "=== og.php debug ===\n";
    echo "slug       : $slug\n";
    echo "title      : $title\n";
    echo "description: $description\n";
    echo "image      : $image\n";
    echo "canonical  : $canonical\n\n";
    echo implode("\n", $debugLog) . "\n";
    exit;
}

function e(string $s): string {
    return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

header('Content-Type: text/html; charset=UTF-8');
?><!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($title) ?></title>
  <meta name="description"         content="<?= e($description) ?>">
  <meta property="og:type"         content="website">
  <meta property="og:url"          content="<?= e($canonical) ?>">
  <meta property="og:title"        content="<?= e($title) ?>">
  <meta property="og:description"  content="<?= e($description) ?>">
  <meta property="og:image"        content="<?= e($web . $image) ?>">
  <meta name="twitter:card"        content="summary_large_image">
  <meta name="twitter:title"       content="<?= e($title) ?>">
  <meta name="twitter:description" content="<?= e($description) ?>">
  <meta name="twitter:image"       content="<?= e($image) ?>">
  <link rel="canonical" href="<?= e($canonical) ?>">
  <meta http-equiv="refresh" content="0;url=<?= e($canonical) ?>">
</head>
<body>
  <a href="<?= e($canonical) ?>"><?= e($title) ?></a>
</body>
</html>
