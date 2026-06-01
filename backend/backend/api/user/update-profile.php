<?php
require_once __DIR__ . '/../includes/functions.php';

if (!in_array($_SERVER['REQUEST_METHOD'], ['POST', 'PUT'])) {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];

$input = json_decode(file_get_contents('php://input'), true);
$firstName = sanitize($input['first_name'] ?? '');
$lastName = sanitize($input['last_name'] ?? '');
$email = sanitize($input['email'] ?? '');

if (empty($firstName) || empty($lastName)) {
    jsonResponse(['error' => 'First and last name are required'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(['error' => 'Invalid email format'], 400);
}

$stmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
$stmt->bind_param("si", $email, $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $stmt->close();
    $conn->close();
    jsonResponse(['error' => 'Email already in use'], 409);
}
$stmt->close();

$stmt = $conn->prepare("UPDATE users SET first_name = ?, last_name = ?, email = ? WHERE id = ?");
$stmt->bind_param("sssi", $firstName, $lastName, $email, $userId);

if ($stmt->execute()) {
    $stmt->close();
    
    $stmt = $conn->prepare("SELECT id, student_id, first_name, last_name, email, role, edubucks_balance FROM users WHERE id = ?");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $updatedUser = $result->fetch_assoc();
    $stmt->close();
    $conn->close();
    
    jsonResponse([
        'success' => true,
        'message' => 'Profile updated successfully',
        'user' => $updatedUser
    ]);
} else {
    $stmt->close();
    $conn->close();
    jsonResponse(['error' => 'Failed to update profile'], 500);
}
