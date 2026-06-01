<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/includes/functions.php';

$conn = getDBConnection();

$email = 'student@eduexchanger.com';
$password = 'password123';
$role = 'student';
$firstName = 'Default';
$lastName = 'Student';
$edubucksBalance = 3;
$monthlyDownloadsLeft = 3;

$stmt = $conn->prepare("SELECT id FROM users WHERE email = ? OR student_id = 'DEFAULT'");
$stmt->bind_param("s", $email);
$stmt->execute();
$existing = $stmt->get_result();

if ($existing->num_rows > 0) {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => true, 'message' => 'Default student account already exists']);
    exit;
}
$stmt->close();

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$conn->query("ALTER TABLE users ADD COLUMN IF NOT EXISTS monthly_downloads_left INT DEFAULT 0 AFTER edubucks_balance");

$studentId = 'EX' . substr(date('Y'), -2) . '00001';

$stmt = $conn->prepare("SELECT student_id FROM users WHERE student_id = ?");
$stmt->bind_param("s", $studentId);
$stmt->execute();
if ($stmt->get_result()->num_rows > 0) {
    $studentId = generateStudentId($conn);
}
$stmt->close();

$stmt = $conn->prepare("INSERT INTO users (student_id, email, password_hash, role, first_name, last_name, edubucks_balance, monthly_downloads_left) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssssssii", $studentId, $email, $hashedPassword, $role, $firstName, $lastName, $edubucksBalance, $monthlyDownloadsLeft);

if ($stmt->execute()) {
    $userId = $stmt->insert_id;
    $stmt->close();
    $conn->close();
    echo json_encode([
        'success' => true,
        'message' => 'Default student account created successfully',
        'data' => [
            'id' => $userId,
            'student_id' => $studentId,
            'email' => $email,
            'role' => $role,
            'edubucks_balance' => $edubucksBalance,
            'monthly_downloads_left' => $monthlyDownloadsLeft
        ]
    ]);
} else {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'error' => 'Failed to create default student: ' . $conn->error]);
}
