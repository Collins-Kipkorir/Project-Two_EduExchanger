<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/includes/functions.php';

$conn = getDBConnection();

$email = 'student@eduexchanger.com';
$password = 'password123';
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

$studentId = 'EX' . substr(date('Y'), -2) . '00001';
$role = 'student';
$firstName = 'Default';
$lastName = 'Student';
$edubucksBalance = 3;

$deleted = 0;
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$existing = $stmt->get_result();

if ($existing->num_rows > 0) {
    $row = $existing->fetch_assoc();
    $userId = $row['id'];
    $stmt->close();

    $conn->query("SET FOREIGN_KEY_CHECKS = 0");
    $delStmt = $conn->prepare("DELETE FROM users WHERE id = ?");
    $delStmt->bind_param("i", $userId);
    $delStmt->execute();
    $deleted = $delStmt->affected_rows;
    $delStmt->close();
    $conn->query("SET FOREIGN_KEY_CHECKS = 1");
}

$stmt = $conn->prepare("SELECT student_id FROM users WHERE student_id = ?");
$stmt->bind_param("s", $studentId);
$stmt->execute();
if ($stmt->get_result()->num_rows > 0) {
    $studentId = generateStudentId($conn);
}
$stmt->close();

$conn->query("ALTER TABLE users ADD COLUMN IF NOT EXISTS monthly_downloads_left INT DEFAULT 0 AFTER edubucks_balance");

$insertStmt = $conn->prepare("INSERT INTO users (student_id, email, password_hash, role, first_name, last_name, edubucks_balance, monthly_downloads_left) VALUES (?, ?, ?, ?, ?, ?, ?, 3)");
$insertStmt->bind_param("ssssssi", $studentId, $email, $hashedPassword, $role, $firstName, $lastName, $edubucksBalance);

if ($insertStmt->execute()) {
    $newId = $insertStmt->insert_id;
    $insertStmt->close();
    $conn->close();

    echo json_encode([
        'success' => true,
        'message' => 'Default student registered successfully',
        'password_hash_algo' => 'PASSWORD_BCRYPT',
        'verify_test' => password_verify($password, $hashedPassword) ? 'PASS' : 'FAIL',
        'data' => [
            'id' => $newId,
            'student_id' => $studentId,
            'email' => $email,
            'role' => $role,
            'edubucks_balance' => $edubucksBalance,
            'records_deleted_first' => $deleted
        ]
    ]);
} else {
    $insertStmt->close();
    $conn->close();
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Insert failed: ' . $conn->error
    ]);
}
