<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];

$input = json_decode(file_get_contents('php://input'), true);
$amount = isset($input['amount']) ? (int)$input['amount'] : 0;

$valid = [100, 300, 800];
if (!in_array($amount, $valid)) {
    $conn->close();
    jsonResponse(['error' => 'Invalid package amount'], 400);
}

$conn->query("UPDATE users SET edubucks_balance = edubucks_balance + $amount WHERE id = $userId");

$stmt = $conn->prepare("INSERT INTO transactions (user_id, amount, type, description) VALUES (?, ?, 'purchase', ?)");
$desc = "Purchased $amount EduBucks package";
$stmt->bind_param("iis", $userId, $amount, $desc);
$stmt->execute();
$stmt->close();

$result = $conn->query("SELECT edubucks_balance FROM users WHERE id = $userId");
$row = $result->fetch_assoc();
$conn->close();

jsonResponse([
    'success' => true,
    'message' => "$amount EduBucks added to your account",
    'balance' => (int)$row['edubucks_balance']
]);
