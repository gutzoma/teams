<?php

class NewsController {
    public static function index(): void {
        $db       = Database::getConnection();
        $category = $_GET['category'] ?? null;
        $featured = $_GET['featured'] ?? null;
        $limit    = min((int)($_GET['limit'] ?? 12), 50);
        $offset   = (int)($_GET['offset'] ?? 0);

        $where = ['n.published = 1'];
        $params = [];

        if ($category) { $where[] = 'n.category = ?'; $params[] = $category; }
        if ($featured)  { $where[] = 'n.featured = 1'; }

        $whereStr = 'WHERE ' . implode(' AND ', $where);
        $sql = "SELECT n.*, u.username AS author_name
                FROM news n
                LEFT JOIN users u ON n.author_id = u.id
                {$whereStr}
                ORDER BY n.created_at DESC
                LIMIT ? OFFSET ?";
        $params[] = $limit;
        $params[] = $offset;

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $news = $stmt->fetchAll();

        $countStmt = $db->prepare("SELECT COUNT(*) FROM news n {$whereStr}");
        $countStmt->execute(array_slice($params, 0, -2));
        $total = $countStmt->fetchColumn();

        success(['items' => $news, 'total' => (int)$total, 'limit' => $limit, 'offset' => $offset]);
    }

    public static function show(string $id): void {
        $db   = Database::getConnection();
        $field = is_numeric($id) ? 'n.id' : 'n.slug';
        $stmt = $db->prepare(
            "SELECT n.*, u.username AS author_name
             FROM news n LEFT JOIN users u ON n.author_id = u.id
             WHERE {$field} = ? AND n.published = 1 LIMIT 1"
        );
        $stmt->execute([$id]);
        $news = $stmt->fetch();
        if (!$news) error('Noticia no encontrada', 404);

        // Increment views
        $db->prepare('UPDATE news SET views = views + 1 WHERE id = ?')->execute([$news['id']]);
        success($news);
    }

    public static function store(): void {
        $payload = requireAuth();
        $body    = getBody();

        $title   = trim($body['title'] ?? '');
        $content = $body['content'] ?? '';
        if (!$title) error('El título es requerido', 422);

        $slug    = slugify($title);
        $db      = Database::getConnection();

        // Ensure slug is unique
        $baseSlug = $slug;
        $i = 1;
        while (true) {
            $check = $db->prepare('SELECT id FROM news WHERE slug = ?');
            $check->execute([$slug]);
            if (!$check->fetch()) break;
            $slug = $baseSlug . '-' . $i++;
        }

        $stmt = $db->prepare(
            'INSERT INTO news (title, slug, content, excerpt, image, category, author_id, published, featured)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $title,
            $slug,
            $content,
            $body['excerpt'] ?? substr(strip_tags($content), 0, 200),
            $body['image'] ?? null,
            $body['category'] ?? 'noticias',
            $payload['sub'],
            (int)($body['published'] ?? 0),
            (int)($body['featured'] ?? 0),
        ]);

        success(['id' => $db->lastInsertId(), 'slug' => $slug], 'Noticia creada', 201);
    }

    public static function update(int $id): void {
        requireAuth();
        $body = getBody();
        $db   = Database::getConnection();

        $check = $db->prepare('SELECT id FROM news WHERE id = ?');
        $check->execute([$id]);
        if (!$check->fetch()) error('Noticia no encontrada', 404);

        $fields = [];
        $params = [];
        $allowed = ['title', 'content', 'excerpt', 'image', 'category', 'published', 'featured'];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) {
                $fields[] = "{$f} = ?";
                $params[] = $body[$f];
            }
        }
        if (empty($fields)) error('No hay campos para actualizar', 422);

        $params[] = $id;
        $db->prepare('UPDATE news SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
        success(null, 'Noticia actualizada');
    }

    public static function destroy(int $id): void {
        requireAuth();
        $db = Database::getConnection();
        $stmt = $db->prepare('DELETE FROM news WHERE id = ?');
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) error('Noticia no encontrada', 404);
        success(null, 'Noticia eliminada');
    }
}
