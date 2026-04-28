<?php
declare(strict_types=1);

// Load .env file into $_ENV (simple parser, no dependencies needed)
$envFile = __DIR__ . '/.env';
if (file_exists($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) continue;
        [$key, $val] = explode('=', $line, 2);
        $key = trim($key);
        $val = trim($val, " \t\r\n\"'");
        if ($key !== '' && !array_key_exists($key, $_ENV)) {
            $_ENV[$key] = $val;
            putenv("{$key}={$val}");
        }
    }
}

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/jwt.php';
require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/middleware/auth.php';
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/NewsController.php';
require_once __DIR__ . '/controllers/BannerController.php';
require_once __DIR__ . '/controllers/TeamController.php';
require_once __DIR__ . '/controllers/PlayerController.php';
require_once __DIR__ . '/controllers/EventController.php';
require_once __DIR__ . '/controllers/UploadController.php';
require_once __DIR__ . '/controllers/EncounterController.php';
require_once __DIR__ . '/controllers/AdvertisementController.php';
require_once __DIR__ . '/controllers/ProductController.php';
require_once __DIR__ . '/controllers/SettingsController.php';
require_once __DIR__ . '/controllers/GalleryController.php';
require_once __DIR__ . '/controllers/StandingController.php';

// Ajuste: eliminar correctamente el prefijo /backend/api
$uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri    = rtrim(preg_replace('#^/api#', '', $uri), '/');
$method = $_SERVER['REQUEST_METHOD'];

// Extraer segmentos
$segments = explode('/', trim($uri, '/'));
$resource = $segments[0] ?? '';
$id       = isset($segments[1]) && is_numeric($segments[1]) ? (int)$segments[1] : null;
$slug     = isset($segments[1]) && !is_numeric($segments[1]) && $segments[1] !== '' ? $segments[1] : null;
$sub      = $segments[2] ?? null;

try {
    switch ($resource) {
        case 'auth':
            $action = $segments[1] ?? '';
            if ($method === 'POST' && $action === 'login')  { AuthController::login();  break; }
            if ($method === 'POST' && $action === 'logout') { AuthController::logout(); break; }
            if ($method === 'GET'  && $action === 'me')     { AuthController::me();     break; }
            error('Ruta no encontrada', 404);
            break;

        case 'news':
            if ($method === 'GET'    && !$id && !$slug) { NewsController::index();          break; }
            if ($method === 'GET'    && $id)            { NewsController::show((string)$id); break; }
            if ($method === 'GET'    && $slug)          { NewsController::show($slug);       break; }
            if ($method === 'POST'   && !$id && !$slug) { NewsController::store();           break; }
            if ($method === 'PUT'    && $id)            { NewsController::update($id);       break; }
            if ($method === 'DELETE' && $id)            { NewsController::destroy($id);      break; }
            error('Ruta no encontrada', 404);
            break;

        case 'banners':
            if ($method === 'GET'    && !$id)  { BannerController::index();       break; }
            if ($method === 'GET'    && $id)   { BannerController::show($id);     break; }
            if ($method === 'POST'   && !$id)  { BannerController::store();       break; }
            if ($method === 'PUT'    && $id)   { BannerController::update($id);   break; }
            if ($method === 'DELETE' && $id)   { BannerController::destroy($id);  break; }
            error('Ruta no encontrada', 404);
            break;

        case 'teams':
            if ($method === 'GET'    && !$id && !$slug) { TeamController::index();          break; }
            if ($method === 'GET'    && $id)            { TeamController::show($id);        break; }
            if ($method === 'GET'    && $slug)          { TeamController::showBySlug($slug);break; }
            if ($method === 'POST'   && !$id && !$slug) { TeamController::store();          break; }
            if ($method === 'PUT'    && $id)            { TeamController::update($id);      break; }
            if ($method === 'DELETE' && $id)            { TeamController::destroy($id);     break; }
            error('Ruta no encontrada', 404);
            break;

        case 'players':
            if ($method === 'GET'    && !$id)  { PlayerController::index();       break; }
            if ($method === 'GET'    && $id)   { PlayerController::show($id);     break; }
            if ($method === 'POST'   && !$id)  { PlayerController::store();       break; }
            if ($method === 'PUT'    && $id)   { PlayerController::update($id);   break; }
            if ($method === 'DELETE' && $id)   { PlayerController::destroy($id);  break; }
            error('Ruta no encontrada', 404);
            break;

        case 'events':
            if ($method === 'GET'    && !$id)  { EventController::index();        break; }
            if ($method === 'GET'    && $id)   { EventController::show($id);      break; }
            if ($method === 'POST'   && !$id)  { EventController::store();        break; }
            if ($method === 'PUT'    && $id)   { EventController::update($id);    break; }
            if ($method === 'DELETE' && $id)   { EventController::destroy($id);   break; }
            error('Ruta no encontrada', 404);
            break;

        case 'encounters':
            $action2 = $segments[1] ?? '';
            if ($method === 'GET'    && !$id)           { EncounterController::index();        break; }
            if ($method === 'POST'   && $action2 === 'import')        { EncounterController::importCsv();  break; }
            if ($method === 'POST'   && $action2 === 'update-scores') { EncounterController::updateCsv();  break; }
            if ($method === 'POST'   && !$id)           { EncounterController::store();        break; }
            if ($method === 'PUT'    && $id)            { EncounterController::update($id);    break; }
            if ($method === 'DELETE' && $id)            { EncounterController::destroy($id);   break; }
            error('Ruta no encontrada', 404);
            break;

        case 'advertisements':
            if ($method === 'GET'    && !$id)  { AdvertisementController::index();       break; }
            if ($method === 'POST'   && !$id)  { AdvertisementController::store();       break; }
            if ($method === 'PUT'    && $id)   { AdvertisementController::update($id);   break; }
            if ($method === 'DELETE' && $id)   { AdvertisementController::destroy($id);  break; }
            error('Ruta no encontrada', 404);
            break;

        // --- Products ---
        case 'products':
            if ($method === 'GET'    && $slug === 'categories')  { ProductController::categories();      break; }
            if ($method === 'GET'    && !$id && !$slug)          { ProductController::index();            break; }
            if ($method === 'GET'    && $id)                     { ProductController::show($id);          break; }
            if ($method === 'GET'    && $slug)                   { ProductController::showBySlug($slug);  break; }
            if ($method === 'POST'   && !$id && !$slug)          { ProductController::store();            break; }
            if ($method === 'PUT'    && $id)                     { ProductController::update($id);        break; }
            if ($method === 'DELETE' && $id)                     { ProductController::destroy($id);       break; }
            error('Ruta no encontrada', 404);
            break;

        // --- Gallery ---
        case 'gallery':
            if ($method === 'GET'    && !$id) { GalleryController::index();        break; }
            if ($method === 'POST'   && !$id) { GalleryController::store();        break; }
            if ($method === 'PUT'    && $id)  { GalleryController::update($id);    break; }
            if ($method === 'DELETE' && $id)  { GalleryController::destroy($id);   break; }
            error('Ruta no encontrada', 404);
            break;

        // --- Settings ---
        case 'settings':
            if ($method === 'GET')                               { SettingsController::index();   break; }
            if ($method === 'POST' || $method === 'PUT')        { SettingsController::update();  break; }
            error('Ruta no encontrada', 404);
            break;

        // --- Upload ---
        case 'upload':
            if ($method === 'POST') { UploadController::upload(); break; }
            error('Método no permitido en upload', 405);
            break;

        case 'standings':
            if ($method === 'GET') { StandingController::index(); break; }
            error('Ruta no encontrada', 404);
            break;

        case 'admin':
            include __DIR__ . '/admin/index.php';
            break;

        default:
            error('Ruta no encontrada', 404);
    }
} catch (PDOException $e) {
    error('Error de base de datos: ' . $e->getMessage(), 500);
} catch (Exception $e) {
    error('Error interno: ' . $e->getMessage(), 500);
}
