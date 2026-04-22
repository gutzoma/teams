<?php

class ProductController {

    private static function checkAuth(): bool {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if ($authHeader && preg_match('/Bearer\s+(.+)/', $authHeader, $matches)) {
            return JWT::decode($matches[1]) !== null;
        }
        return false;
    }

    public static function index(): void {
        $db = Database::getConnection();
        $conditions = [];
        $params = [];

        // Only active products for public; admin sees all
        if (!self::checkAuth()) {
            $conditions[] = 'active = 1';
        } elseif (isset($_GET['active']) && $_GET['active'] !== '') {
            $conditions[] = 'active = ?';
            $params[] = (int)$_GET['active'];
        }

        if (!empty($_GET['search'])) {
            $conditions[] = '(name LIKE ? OR description LIKE ? OR category LIKE ?)';
            $q = '%' . $_GET['search'] . '%';
            $params[] = $q; $params[] = $q; $params[] = $q;
        }

        if (!empty($_GET['category'])) {
            $conditions[] = 'category = ?';
            $params[] = $_GET['category'];
        }

        if (isset($_GET['price_min']) && is_numeric($_GET['price_min'])) {
            $conditions[] = 'price >= ?';
            $params[] = (float)$_GET['price_min'];
        }

        if (isset($_GET['price_max']) && is_numeric($_GET['price_max'])) {
            $conditions[] = 'price <= ?';
            $params[] = (float)$_GET['price_max'];
        }

        if (!empty($_GET['featured'])) {
            $conditions[] = 'featured = 1';
        }

        $where = !empty($conditions) ? 'WHERE ' . implode(' AND ', $conditions) : '';

        // Sort
        $sortMap = [
            'price_asc'  => 'price ASC',
            'price_desc' => 'price DESC',
            'newest'     => 'created_at DESC',
            'featured'   => 'featured DESC, sort_order ASC, created_at DESC',
        ];
        $sortKey = $_GET['sort'] ?? 'featured';
        $orderBy = $sortMap[$sortKey] ?? 'featured DESC, sort_order ASC, created_at DESC';

        // Pagination
        $page    = max(1, (int)($_GET['page'] ?? 1));
        $perPage = min(48, max(1, (int)($_GET['per_page'] ?? 12)));
        $offset  = ($page - 1) * $perPage;

        // Total count
        $countStmt = $db->prepare("SELECT COUNT(*) FROM products $where");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Items
        $stmt = $db->prepare("SELECT * FROM products $where ORDER BY $orderBy LIMIT $perPage OFFSET $offset");
        $stmt->execute($params);
        $items = $stmt->fetchAll();

        foreach ($items as &$item) {
            $item['images'] = $item['images'] ? json_decode($item['images'], true) : [];
        }

        success([
            'items'    => $items,
            'total'    => $total,
            'page'     => $page,
            'per_page' => $perPage,
            'has_more' => ($offset + $perPage) < $total,
        ]);
    }

    public static function categories(): void {
        $db = Database::getConnection();
        $stmt = $db->query(
            "SELECT DISTINCT category FROM products
             WHERE category IS NOT NULL AND category != '' AND active = 1
             ORDER BY category ASC"
        );
        success($stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    public static function show(int $id): void {
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $product = $stmt->fetch();
        if (!$product) error('Producto no encontrado', 404);
        $product['images'] = $product['images'] ? json_decode($product['images'], true) : [];
        success($product);
    }

    public static function showBySlug(string $slug): void {
        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM products WHERE slug = ? LIMIT 1');
        $stmt->execute([$slug]);
        $product = $stmt->fetch();
        if (!$product) error('Producto no encontrado', 404);
        $product['images'] = $product['images'] ? json_decode($product['images'], true) : [];
        success($product);
    }

    public static function store(): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        if (empty($body['name'])) error('El nombre es requerido', 422);

        $base = slugify($body['name']);
        $slug = $base;
        $i    = 1;
        while (true) {
            $s = $db->prepare('SELECT id FROM products WHERE slug = ?');
            $s->execute([$slug]);
            if (!$s->fetch()) break;
            $slug = $base . '-' . $i++;
        }

        $images = !empty($body['images']) && is_array($body['images'])
            ? json_encode(array_values(array_filter($body['images'])))
            : null;

        $stmt = $db->prepare(
            'INSERT INTO products (name, slug, description, price, category, images, active, featured, sort_order)
             VALUES (?,?,?,?,?,?,?,?,?)'
        );
        $stmt->execute([
            $body['name'],
            $slug,
            $body['description'] ?? null,
            isset($body['price']) && $body['price'] !== '' ? (float)$body['price'] : null,
            $body['category'] ?? null,
            $images,
            isset($body['active']) ? (int)$body['active'] : 1,
            isset($body['featured']) ? (int)$body['featured'] : 0,
            (int)($body['sort_order'] ?? 0),
        ]);

        success(['id' => (int)$db->lastInsertId(), 'slug' => $slug], 'Producto creado', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $fields = [];
        $params = [];

        $allowed = ['name', 'description', 'price', 'category', 'active', 'featured', 'sort_order'];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) {
                $fields[] = "{$f} = ?";
                $params[] = ($f === 'price' && $body[$f] === '') ? null : $body[$f];
            }
        }

        if (!empty($body['name'])) {
            $fields[] = 'slug = ?';
            $params[] = slugify($body['name']);
        }

        if (array_key_exists('images', $body)) {
            $fields[] = 'images = ?';
            $params[] = !empty($body['images']) && is_array($body['images'])
                ? json_encode(array_values(array_filter($body['images'])))
                : null;
        }

        if (!empty($fields)) {
            $params[] = $id;
            $db->prepare('UPDATE products SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        }

        success(null, 'Producto actualizado');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db   = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Producto no encontrado', 404);
        success(null, 'Producto eliminado');
    }
}
