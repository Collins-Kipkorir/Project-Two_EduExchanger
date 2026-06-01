<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$loginInput = $input['student_id'] ?? '';
$password = $input['password'] ?? '';

if (empty($loginInput) || empty($password)) {
    jsonResponse(['error' => 'Email/ID and password are required'], 400);
}

$conn = getDBConnection();

// Try to find user by student_id OR email
$stmt = $conn->prepare("SELECT id, student_id, email, password_hash, role, first_name, last_name, edubucks_balance FROM users WHERE student_id = ?");
$stmt->bind_param("s", $loginInput);
$stmt->execute();
$result = $stmt->get_result();

$user = null;
if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();
} else {
    // Try by email
    $stmt2 = $conn->prepare("SELECT id, student_id, email, password_hash, role, first_name, last_name, edubucks_balance FROM users WHERE email = ?");
    $stmt2->bind_param("s", $loginInput);
    $stmt2->execute();
    $result2 = $stmt2->get_result();
    if ($result2->num_rows > 0) {
        $user = $result2->fetch_assoc();
    }
    $stmt2->close();
}
$stmt->close();

if (!$user) {
    jsonResponse(['error' => 'Invalid credentials'], 401);
}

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
