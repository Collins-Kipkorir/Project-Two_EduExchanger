<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

$email = sanitize($input['email'] ?? '');
$password = $input['password'] ?? '';
$firstName = sanitize($input['first_name'] ?? '');
$lastName = sanitize($input['last_name'] ?? '');
$role = sanitize($input['role'] ?? 'student');

if (empty($email) || empty($password) || empty($firstName) || empty($lastName)) {
    jsonResponse(['error' => 'All fields are required'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(['error' => 'Invalid email format'], 400);
}

if (strlen($password) < 6) {
    jsonResponse(['error' => 'Password must be at least 6 characters'], 400);
}

if (!in_array($role, ['student'])) {
    $role = 'student';
}

$conn = getDBConnection();

$inputStudentId = sanitize($input['student_id'] ?? '');

if (empty($inputStudentId)) {
    $conn->close();
    jsonResponse(['error' => 'Student ID is required'], 400);
}

$stmt = $conn->prepare("SELECT id FROM users WHERE email = ? OR student_id = ?");
$stmt->bind_param("ss", $email, $inputStudentId);
$stmt->execute();
if ($stmt->get_result()->num_rows > 0) {
    $stmt->close();
    $conn->close();
    jsonResponse(['error' => 'Email or Student ID already registered'], 409);
}
$stmt->close();

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO users (student_id, email, password_hash, role, first_name, last_name, edubucks_balance) VALUES (?, ?, ?, ?, ?, ?, 120)");
$stmt->bind_param("ssssss", $inputStudentId, $email, $hashedPassword, $role, $firstName, $lastName);

if ($stmt->execute()) {
    $userId = $stmt->insert_id;
    $stmt->close();
    $conn->close();
    
    $token = generateJWT($userId, $role);
    
    jsonResponse([
        'message' => 'Registration successful',
        'token' => $token,
        'user' => [
            'id' => $userId,
            'student_id' => $inputStudentId,
            'email' => $email,
            'role' => $role,
            'name' => $firstName . ' ' . $lastName
        ]
    ], 201);
} else {
    $stmt->close();
    $conn->close();
    jsonResponse(['error' => 'Registration failed'], 500);
}
