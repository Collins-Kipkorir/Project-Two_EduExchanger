<?php
require_once __DIR__ . '/../includes/functions.php';

$user = requireAuth();
$conn = getDBConnection();

$stmt = $conn->prepare("SELECT edubucks_balance FROM users WHERE id = ?");
$stmt->bind_param("i", $user['user_id']);
$stmt->execute();
$result = $stmt->get_result();
$userData = $result->fetch_assoc();
$stmt->close();
$conn->close();

jsonResponse([
    'data' => [
        'balance' => $userData['edubucks_balance'] ?? 0
    ]
]);
