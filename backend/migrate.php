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
addColumnIfMissing($pdo, 'players', 'photo_card',  'VARCHAR(500) DEFAULT NULL');
addColumnIfMissing($pdo, 'players', 'ranking',     'TINYINT UNSIGNED DEFAULT 0');

$pdo->exec("UPDATE teams SET featured = 1 LIMIT 3");
echo "Featured first 3 teams.\n";
echo "Migration complete.\n";
