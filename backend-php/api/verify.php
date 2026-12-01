<?php
// backend-php/api/verify.php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed. Use POST.']);
    exit();
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data || !isset($data['narrative']) || !isset($data['disorder_label'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Narrative and disorder label are required.']);
    exit();
}

$pdo = getDb();
if (!$pdo) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database connection unavailable.']);
    exit();
}

$predictionId = !empty($data['prediction_id']) ? (int)$data['prediction_id'] : null;
$narrative = trim($data['narrative']);
$disorderLabel = trim($data['disorder_label']);
$disorderCode = isset($data['disorder_code']) ? trim($data['disorder_code']) : 'custom';
$isCorrected = !empty($data['is_corrected']) ? 1 : 0;
$originalPrediction = isset($data['original_prediction']) ? trim($data['original_prediction']) : $disorderLabel;
$confidence = isset($data['confidence']) ? (float)$data['confidence'] : 0.0;
$notes = isset($data['notes']) ? trim($data['notes']) : null;
$verifiedBy = isset($data['verified_by']) ? trim($data['verified_by']) : 'Clinical Reviewer';

try {
    // 1. Insert into verified_training_data
    $stmt = $pdo->prepare("
        INSERT INTO verified_training_data 
        (prediction_id, narrative, disorder_label, disorder_code, is_corrected, original_prediction, confidence_at_verification, source, verified_by, notes)
        VALUES 
        (:prediction_id, :narrative, :disorder_label, :disorder_code, :is_corrected, :original_prediction, :confidence, 'human_in_the_loop', :verified_by, :notes)
    ");

    $stmt->execute([
        ':prediction_id' => $predictionId,
        ':narrative' => $narrative,
        ':disorder_label' => $disorderLabel,
        ':disorder_code' => $disorderCode,
        ':is_corrected' => $isCorrected,
        ':original_prediction' => $originalPrediction,
        ':confidence' => $confidence,
        ':verified_by' => $verifiedBy,
        ':notes' => $notes
    ]);

    $verifiedId = (int)$pdo->lastInsertId();

    // 2. If attached to a prediction_id, update predictions_log status
    if ($predictionId) {
        $updateStatus = $isCorrected ? 'verified_corrected' : 'verified_correct';
        $updateStmt = $pdo->prepare("
            UPDATE predictions_log 
            SET status = :status, verified_label = :verified_label, clinician_notes = :notes
            WHERE id = :id
        ");
        $updateStmt->execute([
            ':status' => $updateStatus,
            ':verified_label' => $disorderLabel,
            ':notes' => $notes,
            ':id' => $predictionId
        ]);
    }

    // 3. Count total verified samples in database
    $countStmt = $pdo->query("SELECT COUNT(*) AS total_verified FROM verified_training_data");
    $totalVerified = (int)$countStmt->fetchColumn();

    echo json_encode([
        'status' => 'success',
        'message' => 'Clinical sample successfully verified and persisted to active-learning repository.',
        'verified_id' => $verifiedId,
        'prediction_id' => $predictionId,
        'total_verified_records' => $totalVerified,
        'disorder_label' => $disorderLabel,
        'is_corrected' => (bool)$isCorrected
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
