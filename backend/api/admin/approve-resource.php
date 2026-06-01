<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();

if ($user['role'] !== 'admin') {
    jsonResponse(['error' => 'Unauthorized'], 403);
}

$input = json_decode(file_get_contents('php://input'), true);
$resourceId = (int)($input['resource_id'] ?? 0);
$action = sanitize($input['action'] ?? '');

if (!$resourceId || !in_array($action, ['approve', 'reject'])) {
    jsonResponse(['error' => 'Invalid request'], 400);
}

$conn = getDBConnection();

$stmt = $conn->prepare("SELECT * FROM resources WHERE id = ?");
$stmt->bind_param("i", $resourceId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    jsonResponse(['error' => 'Resource not found'], 404);
}

$resource = $result->fetch_assoc();
$stmt->close();

if ($action === 'approve') {
    $stmt = $conn->prepare("UPDATE resources SET status = 'approved' WHERE id = ?");
    $stmt->bind_param("i", $resourceId);
    $stmt->execute();
    $stmt->close();

    $edubucksReward = 5;
    $stmt = $conn->prepare("UPDATE users SET edubucks_balance = edubucks_balance + ? WHERE id = ?");
    $stmt->bind_param("ii", $edubucksReward, $resource['user_id']);
    $stmt->execute();
    $stmt->close();

    $stmt = $conn->prepare("SELECT edubucks_balance FROM users WHERE id = ?");
    $stmt->bind_param("i", $resource['user_id']);
    $stmt->execute();
    $result = $stmt->get_result();
    $newBalance = $result->fetch_assoc()['edubucks_balance'];
    $stmt->close();

    $stmt = $conn->prepare("INSERT INTO transactions (user_id, type, amount, balance_after, description, reference_type, reference_id) VALUES (?, 'credit', ?, ?, ?, 'upload', ?)");
    $desc = "Uploaded: " . $resource['title'];
    $stmt->bind_param("iisii", $resource['user_id'], $edubucksReward, $newBalance, $desc, $resourceId);
    $stmt->execute();
    $stmt->close();

    $conn->close();

    jsonResponse([
        'success' => true,
        'message' => 'Resource approved',
        'data' => ['edubucks_awarded' => $edubucksReward]
    ]);
} else {
    $stmt = $conn->prepare("UPDATE resources SET status = 'rejected' WHERE id = ?");
    $stmt->bind_param("i", $resourceId);
    $stmt->execute();
    $stmt->close();
    $conn->close();

    jsonResponse([
        'success' => true,
        'message' => 'Resource rejected'
    ]);
}
