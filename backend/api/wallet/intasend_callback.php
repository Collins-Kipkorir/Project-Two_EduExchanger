<?php
require_once __DIR__ . '/../includes/functions.php';

header('Content-Type: application/json');

// IntaSend sends POST JSON — capture raw body
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid payload']);
    exit();
}

$state = strtoupper($data['state'] ?? $data['status'] ?? '');

// Only act on COMPLETE payments
if ($state !== 'COMPLETE') {
    echo json_encode(['status' => 'received', 'state' => $state]);
    exit();
}

$email = $data['email'] ?? '';
$amount = (int)($data['amount'] ?? 0);

if (!$email || !$amount) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Missing email or amount']);
    exit();
}

// Map KES amount to EduBucks (1 KES = 1 EB)
$validMap = [100 => 100, 300 => 300, 800 => 800];
$eb = $validMap[$amount] ?? 0;

if ($eb === 0) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Unrecognised amount']);
    exit();
}

$conn = getDBConnection();

// Find user by email
$stmt = $conn->prepare("SELECT id, edubucks_balance FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

if (!$user) {
    $conn->close();
    echo json_encode(['status' => 'error', 'message' => 'User not found']);
    exit();
}

$userId = (int)$user['id'];

// Credit EduBucks
$conn->query("UPDATE users SET edubucks_balance = edubucks_balance + $eb WHERE id = $userId");

// Record transaction
$stmt = $conn->prepare("INSERT INTO transactions (user_id, type, amount, description, created_at) VALUES (?, 'purchase', ?, ?, NOW())");
$desc = "Purchased $eb EduBucks via M-Pesa";
$stmt->bind_param("iis", $userId, $eb, $desc);
$stmt->execute();
$stmt->close();

$conn->close();

echo json_encode([
    'status' => 'success',
    'message' => "$eb EduBucks credited to $email"
]);
