<?php
// backend-php/api/records.php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';

$pdo = getDb();
if (!$pdo) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database connection unavailable.']);
    exit();
}

$type = isset($_GET['type']) ? trim($_GET['type']) : 'predictions'; // 'predictions' or 'verified'
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$disorder = isset($_GET['disorder']) ? trim($_GET['disorder']) : '';
$status = isset($_GET['status']) ? trim($_GET['status']) : '';
$page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
$limit = isset($_GET['limit']) ? min(100, max(5, (int)$_GET['limit'])) : 15;
$offset = ($page - 1) * $limit;

try {
    if ($type === 'verified') {
        // Query verified_training_data
        $whereClauses = [];
        $params = [];

        if (!empty($search)) {
            $whereClauses[] = "(narrative LIKE :search OR disorder_label LIKE :search2 OR notes LIKE :search3)";
            $params[':search'] = "%$search%";
            $params[':search2'] = "%$search%";
            $params[':search3'] = "%$search%";
        }

        if (!empty($disorder) && $disorder !== 'all') {
            $whereClauses[] = "(disorder_code = :disorder OR disorder_label = :disorder_label)";
            $params[':disorder'] = $disorder;
            $params[':disorder_label'] = $disorder;
        }

        $whereSql = count($whereClauses) > 0 ? "WHERE " . implode(" AND ", $whereClauses) : "";

        // Total count
        $countSql = "SELECT COUNT(*) FROM verified_training_data $whereSql";
        $countStmt = $pdo->prepare($countSql);
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Data query
        $dataSql = "
            SELECT id, prediction_id, narrative, disorder_label, disorder_code, is_corrected, 
                   original_prediction, confidence_at_verification, source, verified_by, notes, created_at 
            FROM verified_training_data 
            $whereSql 
            ORDER BY created_at DESC 
            LIMIT :limit OFFSET :offset
        ";
        $stmt = $pdo->prepare($dataSql);
        foreach ($params as $key => $val) {
            $stmt->bindValue($key, $val);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll();

        echo json_encode([
            'status' => 'success',
            'type' => 'verified',
            'total' => $total,
            'page' => $page,
            'limit' => $limit,
            'total_pages' => ceil($total / $limit),
            'records' => $items
        ]);
    } else {
        // Query predictions_log
        $whereClauses = [];
        $params = [];

        if (!empty($search)) {
            $whereClauses[] = "(narrative LIKE :search OR predicted_disorder LIKE :search2 OR verified_label LIKE :search3)";
            $params[':search'] = "%$search%";
            $params[':search2'] = "%$search%";
            $params[':search3'] = "%$search%";
        }

        if (!empty($disorder) && $disorder !== 'all') {
            $whereClauses[] = "(disorder_code = :disorder OR predicted_disorder = :disorder_label)";
            $params[':disorder'] = $disorder;
            $params[':disorder_label'] = $disorder;
        }

        if (!empty($status) && $status !== 'all') {
            $whereClauses[] = "status = :status";
            $params[':status'] = $status;
        }

        $whereSql = count($whereClauses) > 0 ? "WHERE " . implode(" AND ", $whereClauses) : "";

        // Total count
        $countSql = "SELECT COUNT(*) FROM predictions_log $whereSql";
        $countStmt = $pdo->prepare($countSql);
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Data query
        $dataSql = "
            SELECT id, narrative, age_group, gender, symptom_duration, predicted_disorder, 
                   disorder_code, confidence, severity, differential_diagnosis, explainable_keywords, 
                   clinical_summary, crisis_detected, status, verified_label, clinician_notes, created_at 
            FROM predictions_log 
            $whereSql 
            ORDER BY created_at DESC 
            LIMIT :limit OFFSET :offset
        ";
        $stmt = $pdo->prepare($dataSql);
        foreach ($params as $key => $val) {
            $stmt->bindValue($key, $val);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $items = $stmt->fetchAll();

        // Parse JSON columns
        foreach ($items as &$item) {
            if (!empty($item['differential_diagnosis'])) {
                $item['differential_diagnosis'] = json_decode($item['differential_diagnosis'], true);
            }
            if (!empty($item['explainable_keywords'])) {
                $item['explainable_keywords'] = json_decode($item['explainable_keywords'], true);
            }
        }

        echo json_encode([
            'status' => 'success',
            'type' => 'predictions',
            'total' => $total,
            'page' => $page,
            'limit' => $limit,
            'total_pages' => ceil($total / $limit),
            'records' => $items
        ]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
