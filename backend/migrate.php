<?php
$pdo = new PDO('mysql:host=mysql;dbname=solobeis;charset=utf8mb4', 'solobeis_user', 'solobeis_pass', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
]);

function addColumnIfMissing(PDO $pdo, string $table, string $column, string $definition): void {
    $stmt = $pdo->query("SHOW COLUMNS FROM `$table` LIKE '$column'");
    if ($stmt->rowCount() === 0) {
        $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$column` $definition");
        echo "Added $table.$column\n";
    } else {
        echo "Exists $table.$column\n";
    }
}

addColumnIfMissing($pdo, 'teams',   'featured',   'TINYINT(1) DEFAULT 0');
addColumnIfMissing($pdo, 'teams',   'live_url',   'VARCHAR(500) DEFAULT NULL');
addColumnIfMissing($pdo, 'players', 'photo_card',  'VARCHAR(500) DEFAULT NULL');
addColumnIfMissing($pdo, 'players', 'ranking',     'TINYINT UNSIGNED DEFAULT 0');
addColumnIfMissing($pdo, 'players', 'nickname',    'VARCHAR(100) DEFAULT NULL');
addColumnIfMissing($pdo, 'players', 'phone',       'VARCHAR(30) DEFAULT NULL');
addColumnIfMissing($pdo, 'teams',   'manager',     'VARCHAR(150) DEFAULT NULL');
addColumnIfMissing($pdo, 'teams',   'phone1',      'VARCHAR(30) DEFAULT NULL');
addColumnIfMissing($pdo, 'teams',   'phone2',      'VARCHAR(30) DEFAULT NULL');
addColumnIfMissing($pdo, 'teams',   'og_image',    'VARCHAR(500) DEFAULT NULL');

// Team gallery
$pdo->exec("CREATE TABLE IF NOT EXISTS `team_gallery` (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    team_id    INT NOT NULL,
    image      VARCHAR(500) NOT NULL,
    caption    VARCHAR(500) DEFAULT NULL,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    KEY idx_tg_team (team_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
echo "Ensured team_gallery table.\n";

// Encounters table
$pdo->exec("CREATE TABLE IF NOT EXISTS `encounters` (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    home_team_id   INT DEFAULT NULL,
    away_team_id   INT DEFAULT NULL,
    home_team_name VARCHAR(120) DEFAULT NULL,
    away_team_name VARCHAR(120) DEFAULT NULL,
    division       VARCHAR(80)  DEFAULT NULL,
    season         VARCHAR(20)  DEFAULT NULL,
    field          VARCHAR(150) DEFAULT NULL,
    field_map_url  VARCHAR(500) DEFAULT NULL,
    game_date      DATETIME     NOT NULL,
    home_score     TINYINT UNSIGNED DEFAULT NULL,
    away_score     TINYINT UNSIGNED DEFAULT NULL,
    status         ENUM('scheduled','completed','postponed','cancelled') DEFAULT 'scheduled',
    notes          TEXT DEFAULT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
echo "Ensured encounters table.\n";

addColumnIfMissing($pdo, 'encounters', 'season',       'VARCHAR(20) DEFAULT NULL AFTER division');
addColumnIfMissing($pdo, 'encounters', 'field_map_url', 'VARCHAR(500) DEFAULT NULL AFTER field');

// Allow advertisements.team_id to be NULL (global ads)
try {
    $pdo->exec("ALTER TABLE advertisements MODIFY COLUMN team_id INT DEFAULT NULL");
    echo "Made advertisements.team_id nullable.\n";
} catch (Exception $e) {
    echo "advertisements.team_id: " . $e->getMessage() . "\n";
}

// Advertisements table
$pdo->exec("CREATE TABLE IF NOT EXISTS `advertisements` (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    team_id      INT NOT NULL,
    type         ENUM('popup','banner') NOT NULL DEFAULT 'banner',
    text         VARCHAR(1000) DEFAULT NULL,
    image        VARCHAR(500) DEFAULT NULL,
    image_mobile VARCHAR(500) DEFAULT NULL,
    link         VARCHAR(500) DEFAULT NULL,
    active       TINYINT(1) DEFAULT 1,
    sort_order   INT DEFAULT 0,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
echo "Ensured advertisements table.\n";

// Regenerate slugs for all teams (keeps slugs fresh when names change)
$teamsWithoutSlug = $pdo->query("SELECT id, name FROM teams")->fetchAll(PDO::FETCH_ASSOC);
foreach ($teamsWithoutSlug as $t) {
    $slug = strtolower($t['name']);
    $map  = ['á'=>'a','à'=>'a','ä'=>'a','â'=>'a','ã'=>'a','é'=>'e','è'=>'e','ë'=>'e','ê'=>'e',
             'í'=>'i','ì'=>'i','ï'=>'i','î'=>'i','ó'=>'o','ò'=>'o','ö'=>'o','ô'=>'o','õ'=>'o',
             'ú'=>'u','ù'=>'u','ü'=>'u','û'=>'u','ñ'=>'n','ç'=>'c'];
    $slug = strtr($slug, $map);
    $slug = preg_replace('/[^a-z0-9\s-]/', '', $slug);
    $slug = trim(preg_replace('/[\s]+/', '-', $slug), '-');
    $pdo->prepare("UPDATE teams SET slug = ? WHERE id = ?")->execute([$slug, $t['id']]);
    echo "Slugified team {$t['id']}: {$slug}\n";
}

$pdo->exec("UPDATE teams SET featured = 1 LIMIT 3");
echo "Featured first 3 teams.\n";
// Add 'tienda' position to banners ENUM
try {
    $pdo->exec("ALTER TABLE banners MODIFY COLUMN position ENUM('hero','sidebar','footer','tienda') DEFAULT 'hero'");
    echo "Updated banners.position enum.\n";
} catch (Exception $e) {
    echo "banners.position: " . $e->getMessage() . "\n";
}

// Products table
$pdo->exec("CREATE TABLE IF NOT EXISTS `products` (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    slug        VARCHAR(255) NOT NULL,
    description TEXT DEFAULT NULL,
    price       DECIMAL(10,2) DEFAULT NULL,
    category    VARCHAR(100) DEFAULT NULL,
    images      JSON DEFAULT NULL,
    active      TINYINT(1) DEFAULT 1,
    featured    TINYINT(1) DEFAULT 0,
    sort_order  INT DEFAULT 0,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_product_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
echo "Ensured products table.\n";

// Settings table (key-value store for WhatsApp config, etc.)
$pdo->exec("CREATE TABLE IF NOT EXISTS `settings` (
    setting_key   VARCHAR(100) NOT NULL PRIMARY KEY,
    setting_value TEXT DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
echo "Ensured settings table.\n";

// Multi-league sport support
addColumnIfMissing($pdo, 'teams',      'sport', "ENUM('baseball','softball') NOT NULL DEFAULT 'baseball'");
addColumnIfMissing($pdo, 'encounters', 'sport', "ENUM('baseball','softball') NOT NULL DEFAULT 'baseball'");
echo "Sport columns ready.\n";

echo "Migration complete.\n";
