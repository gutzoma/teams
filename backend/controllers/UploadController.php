<?php

class UploadController {
    private static array $allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    private static int   $maxSize = 5 * 1024 * 1024; // 5MB

    public static function upload(): void {
        requireAuth();

        if (empty($_FILES['file'])) {
            error('No se recibió ningún archivo', 422);
        }

        $file = $_FILES['file'];

        if ($file['error'] !== UPLOAD_ERR_OK) {
            error('Error al subir el archivo: ' . $file['error'], 422);
        }

        if ($file['size'] > self::$maxSize) {
            error('El archivo excede el tamaño máximo de 5MB', 422);
        }

        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime  = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!in_array($mime, self::$allowed)) {
            error('Tipo de archivo no permitido. Use JPG, PNG, WEBP o GIF.', 422);
        }

        $ext      = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = uniqid('img_', true) . '.' . strtolower($ext);

        // Resolve upload directory: if env var is relative, anchor it to the backend root
        $envDir    = $_ENV['UPLOAD_DIR'] ?? getenv('UPLOAD_DIR') ?? '';
        $backendRoot = dirname(__DIR__); // controllers/ -> backend/
        if ($envDir === '' || $envDir === null) {
            $uploadDir = $backendRoot . '/uploads';
        } elseif ($envDir[0] === '/') {
            $uploadDir = rtrim($envDir, '/');
        } else {
            $uploadDir = $backendRoot . '/' . trim($envDir, '/');
        }

        if (!is_dir($uploadDir)) {
            if (!mkdir($uploadDir, 0775, true)) {
                error('No se pudo crear el directorio de uploads: ' . $uploadDir, 500);
            }
        }

        if (!is_writable($uploadDir)) {
            error('El directorio de uploads no tiene permisos de escritura: ' . $uploadDir, 500);
        }

        $destination = $uploadDir . '/' . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destination)) {
            error('No se pudo guardar el archivo en: ' . $destination, 500);
        }

        // Public URL: configurable via UPLOAD_URL env var
        $uploadUrl = rtrim($_ENV['UPLOAD_URL'] ?? getenv('UPLOAD_URL') ?? '/uploads', '/');

        success([
            'filename' => $filename,
            'url'      => $uploadUrl . '/' . $filename,
            'size'     => $file['size'],
            'mime'     => $mime,
        ], 'Archivo subido exitosamente', 201);
    }
}
