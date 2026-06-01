<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/../includes/cors.php';
header('Content-Type: application/json; charset=UTF-8');

try {
    require_once __DIR__ . '/../includes/functions.php';

    $user = requireAuth();
    $conn = getDBConnection();
    $userId = $user['user_id'];

    $stmt = $conn->prepare("SELECT id, student_id, email, role, first_name, last_name, edubucks_balance, avatar, bio, created_at FROM users WHERE id = ?");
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
    $conn->close();

    jsonResponse([
        'id' => $userData['id'],
        'student_id' => $userData['student_id'],
        'email' => $userData['email'],
        'role' => $userData['role'],
        'name' => $userData['first_name'] . ' ' . $userData['last_name'],
        'first_name' => $userData['first_name'],
        'last_name' => $userData['last_name'],
        'edubucks_balance' => $userData['edubucks_balance'],
        'avatar' => $userData['avatar'],
        'bio' => $userData['bio'],
        'created_at' => $userData['created_at']
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database operation failed", "details" => $e->getMessage()]);
    exit();
}
