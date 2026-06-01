<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];

$input = json_decode(file_get_contents('php://input'), true);
$password = $input['password'] ?? '';

if (empty($password)) {
    jsonResponse(['error' => 'Current password is required'], 400);
}

$stmt = $conn->prepare("SELECT password_hash FROM users WHERE id = ?");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    jsonResponse(['error' => 'User not found'], 404);
}

$userData = $result->fetch_assoc();
$stmt->close();

if (!password_verify($password, $userData['password_hash'])) {
    $conn->close();
    jsonResponse(['error' => 'Incorrect password'], 401);
}

$conn->begin_transaction();
try {
    $stmt = $conn->prepare("DELETE FROM transactions WHERE user_id = ?");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $stmt->close();

    $stmt = $conn->prepare("DELETE FROM resources WHERE user_id = ?");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $stmt->close();

    $stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $stmt->close();

    $conn->commit();
    $conn->close();

    jsonResponse(['success' => true, 'message' => 'Account deleted successfully']);
} catch (Exception $e) {
    $conn->rollback();
    $conn->close();
    jsonResponse(['error' => 'Failed to delete account'], 500);
}
