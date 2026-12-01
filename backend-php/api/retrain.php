<?php
// backend-php/api/retrain.php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed. Use POST.']);
    exit();
}

$pdo = getDb();
if (!$pdo) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database connection unavailable.']);
    exit();
}

try {
    // 1. Fetch verified records from MySQL
    $stmt = $pdo->query("SELECT narrative, disorder_label FROM verified_training_data ORDER BY id ASC");
    $verifiedRows = $stmt->fetchAll();
    $verifiedCount = count($verifiedRows);

    // 2. Format payload for Python FastAPI /retrain endpoint
    $payload = [
        'additional_samples' => $verifiedRows
    ];

    $pythonRetrainUrl = "http://127.0.0.1:8000/retrain";
    $postData = json_encode($payload);

    $ch = curl_init($pythonRetrainUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Content-Length: ' . strlen($postData)
    ]);
    curl_setopt($ch, CURLOPT_TIMEOUT, 60);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    if (PHP_VERSION_ID < 80500) {
        @curl_close($ch);
    }

    if ($httpCode !== 200 || !$response) {
        http_response_code(502);
        echo json_encode([
            'status' => 'error',
            'message' => 'Python ML engine retraining request failed.',
            'debug' => $curlError ?: 'HTTP Code: ' . $httpCode
        ]);
        exit();
    }

    $retrainResult = json_decode($response, true);
    if (!$retrainResult || !isset($retrainResult['accuracy'])) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Invalid retraining response from AI engine.']);
        exit();
    }

    // 3. Log retraining event into MySQL retraining_logs
    $logStmt = $pdo->prepare("
        INSERT INTO retraining_logs 
        (total_samples, verified_samples_added, train_accuracy, f1_macro, status, triggered_by, notes)
        VALUES 
        (:total_samples, :verified_samples_added, :train_accuracy, :f1_macro, 'completed', 'admin_portal', :notes)
    ");

    $totalSamples = (int)($retrainResult['total_samples'] ?? (3900 + $verifiedCount));
    $accDec = ((float)$retrainResult['accuracy']) / 100.0;
    $f1Dec = ((float)$retrainResult['f1_macro']) / 100.0;
    $notes = "Retrained via active learning pipeline with {$verifiedCount} verified clinical samples.";

    $logStmt->execute([
        ':total_samples' => $totalSamples,
        ':verified_samples_added' => $verifiedCount,
        ':train_accuracy' => $accDec,
        ':f1_macro' => $f1Dec,
        ':notes' => $notes
    ]);

    $logId = (int)$pdo->lastInsertId();

    echo json_encode([
        'status' => 'success',
        'message' => 'Model successfully retrained and hot-reloaded with zero downtime.',
        'retraining_log_id' => $logId,
        'verified_samples_included' => $verifiedCount,
        'total_dataset_samples' => $totalSamples,
        'new_accuracy' => $retrainResult['accuracy'],
        'new_f1_macro' => $retrainResult['f1_macro'],
        'timestamp' => date('Y-m-d H:i:s')
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}
