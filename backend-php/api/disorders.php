<?php
// backend-php/api/disorders.php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDb();
if (!$pdo) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database connection unavailable.']);
    exit();
}

try {
    $code = isset($_GET['code']) ? trim($_GET['code']) : null;

    if ($code) {
        $stmt = $pdo->prepare("SELECT * FROM disorder_catalog WHERE code = :code LIMIT 1");
        $stmt->execute([':code' => $code]);
        $disorder = $stmt->fetch();

        if (!$disorder) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Disorder not found.']);
            exit();
        }

        echo json_encode(['status' => 'success', 'disorder' => $disorder]);
    } else {
        $stmt = $pdo->query("SELECT * FROM disorder_catalog ORDER BY id ASC");
        $disorders = $stmt->fetchAll();

        echo json_encode([
            'status' => 'success',
            'count' => count($disorders),
            'disorders' => $disorders
        ]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
