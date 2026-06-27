<?php
/**
 * Router script for PHP's built-in development server.
 * Fixes Windows compatibility issues with OPTIONS preflight requests.
 *
 * Usage: php -S localhost:8000 router.php
 */

$uri = $_SERVER['REQUEST_URI'];

// Remove query string from URI for file path resolution
$path = parse_url($uri, PHP_URL_PATH);

// Build the full file path
$filePath = __DIR__ . $path;

// If the file exists and is a PHP file, include it
if (file_exists($filePath) && pathinfo($filePath, PATHINFO_EXTENSION) === 'php') {
    require $filePath;
    return true;
}

// If the file exists and is a static file, let the built-in server handle it
if (file_exists($filePath) && !is_dir($filePath)) {
    return false;
}

// Default: 404
http_response_code(404);
echo json_encode(['error' => 'Not Found']);
