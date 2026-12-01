<?php
// backend-php/api/predict.php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed. Use POST.']);
    exit();
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data || !isset($data['narrative']) || empty(trim($data['narrative']))) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Patient narrative text is required.']);
    exit();
}

$narrative = trim($data['narrative']);
if (strlen($narrative) < 15) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Narrative must be at least 15 characters long for clinical assessment.']);
    exit();
}

$age_group = isset($data['age_group']) ? htmlspecialchars(trim($data['age_group'])) : '18-25';
$gender = isset($data['gender']) ? htmlspecialchars(trim($data['gender'])) : 'Prefer not to say';
$symptom_duration = isset($data['symptom_duration']) ? htmlspecialchars(trim($data['symptom_duration'])) : '1 - 6 Months';

// Send payload to Python FastAPI Microservice
$pythonEndpoint = "http://127.0.0.1:8000/predict";

$postData = json_encode([
    'narrative' => $narrative,
    'age_group' => $age_group,
    'gender' => $gender,
    'symptom_duration' => $symptom_duration
]);

$ch = curl_init($pythonEndpoint);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Content-Length: ' . strlen($postData)
]);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);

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
        'message' => 'Failed to communicate with AI/ML Microservice.',
        'debug' => $curlError ?: 'HTTP Code: ' . $httpCode
    ]);
    exit();
}

$mlResult = json_decode($response, true);
if (!$mlResult || !isset($mlResult['primary_prediction'])) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Invalid response from AI model.']);
    exit();
}

// Log prediction into MySQL database
$pdo = getDb();
$predictionId = null;

if ($pdo) {
    try {
        $stmt = $pdo->prepare("
            INSERT INTO predictions_log 
            (narrative, age_group, gender, symptom_duration, predicted_disorder, disorder_code, 
             confidence, severity, differential_diagnosis, explainable_keywords, clinical_summary, crisis_detected, status)
            VALUES 
            (:narrative, :age_group, :gender, :symptom_duration, :predicted_disorder, :disorder_code,
             :confidence, :severity, :differential_diagnosis, :explainable_keywords, :clinical_summary, :crisis_detected, 'unverified')
        ");

        $crisisFlag = (!empty($mlResult['crisis_detected'])) ? 1 : 0;
        $differentialJson = json_encode($mlResult['top_differential'] ?? []);
        $keywordsJson = json_encode($mlResult['explainable_keywords'] ?? []);

        $stmt->execute([
            ':narrative' => $narrative,
            ':age_group' => $age_group,
            ':gender' => $gender,
            ':symptom_duration' => $symptom_duration,
            ':predicted_disorder' => $mlResult['primary_prediction'],
            ':disorder_code' => $mlResult['disorder_code'] ?? 'general',
            ':confidence' => $mlResult['confidence'] ?? 0.0,
            ':severity' => $mlResult['severity'] ?? 'Moderate',
            ':differential_diagnosis' => $differentialJson,
            ':explainable_keywords' => $keywordsJson,
            ':clinical_summary' => $mlResult['clinical_summary'] ?? '',
            ':crisis_detected' => $crisisFlag
        ]);

        $predictionId = (int)$pdo->lastInsertId();
    } catch (Exception $e) {
        error_log("Failed to insert prediction log: " . $e->getMessage());
    }
}

// Attach prediction_id to returned payload for human-in-the-loop verification
$mlResult['prediction_id'] = $predictionId;
echo json_encode($mlResult);
