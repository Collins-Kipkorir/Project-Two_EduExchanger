<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$studentId = sanitize($input['student_id'] ?? '');
$password = $input['password'] ?? '';

if (empty($studentId) || empty($password)) {
    jsonResponse(['error' => 'Student ID and password are required'], 400);
}

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT id, student_id, email, password_hash, role, first_name, last_name, edubucks_balance FROM users WHERE student_id = ? OR email = ?");
$stmt->bind_param("ss", $studentId, $studentId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    jsonResponse(['error' => 'Invalid credentials'], 401);
}

$user = $result->fetch_assoc();
$stmt->close();

if (!password_verify($password, $user['password_hash'])) {
    jsonResponse(['error' => 'Invalid credentials'], 401);
}

$token = generateJWT($user['id'], $user['role']);

jsonResponse([
    'message' => 'Login successful',
    'token' => $token,
    'user' => [
        'id' => $user['id'],
        'student_id' => $user['student_id'],
        'email' => $user['email'],
        'role' => $user['role'],
        'name' => $user['first_name'] . ' ' . $user['last_name'],
        'edubucks_balance' => $user['edubucks_balance']
    ]
]);
