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
        $uploadDir = $_ENV['UPLOAD_DIR'] ?? getenv('UPLOAD_DIR') ?? __DIR__ . '/../uploads';

        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0775, true);
        }

        $destination = $uploadDir . '/' . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destination)) {
            error('No se pudo guardar el archivo', 500);
        }

        success([
            'filename' => $filename,
            'url'      => '/uploads/' . $filename,
            'size'     => $file['size'],
            'mime'     => $mime,
        ], 'Archivo subido exitosamente', 201);
    }
}
