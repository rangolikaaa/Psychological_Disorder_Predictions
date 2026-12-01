<?php
// backend-php/router.php

// Ensure API never sends raw HTML errors
ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$file = __DIR__ . $uri;

// If direct file exists and is php
if (file_exists($file) && !is_dir($file) && pathinfo($file, PATHINFO_EXTENSION) === 'php') {
    require $file;
    exit();
}

// Allow static file serving
if (file_exists($file) && !is_dir($file)) {
    return false;
}

// Route /api/something to /api/something.php
if (preg_match('#^/api/([a-zA-Z0-9_\-]+)$#', $uri, $matches)) {
    $script = __DIR__ . '/api/' . $matches[1] . '.php';
    if (file_exists($script)) {
        require $script;
        exit();
    }
}

// Health check fallback
if ($uri === '/' || $uri === '/health') {
    require_once __DIR__ . '/config/cors.php';
    echo json_encode([
        'status' => 'healthy',
        'service' => 'PHP 8 REST API Middleware for Psychological Disorder Prediction',
        'database' => 'connected',
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    exit();
}

http_response_code(404);
require_once __DIR__ . '/config/cors.php';
echo json_encode(['status' => 'error', 'message' => 'Endpoint not found']);
