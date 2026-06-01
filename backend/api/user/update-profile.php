<?php
require_once __DIR__ . '/../includes/cors.php';
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../core/Response.php';
require_once __DIR__ . '/../core/Middleware.php';

if (!in_array($_SERVER['REQUEST_METHOD'], ['PUT', 'POST'])) {
    Response::error('Method not allowed. Use PUT or POST.', 405);
}

$currentUser = Middleware::requireAuth();
$userId = (int) $currentUser['user_id'];

try {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) Response::error('Invalid JSON input.', 400);

    $firstName = trim($input['first_name'] ?? '');
    $lastName = trim($input['last_name'] ?? '');
    $email = trim($input['email'] ?? '');
    $role = $input['role'] ?? '';

    $errors = [];
    if (empty($firstName)) $errors['first_name'] = 'First name is required.';
    if (empty($lastName)) $errors['last_name'] = 'Last name is required.';
    if (empty($email)) {
        $errors['email'] = 'Email is required.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Invalid email format.';
    }
    if (!empty($role) && $role !== 'student' && $role !== 'admin') {
        $errors['role'] = 'Invalid role specified.';
    }
    if (!empty($errors)) Response::error('Validation failed.', 422, $errors);

    $db = getDB();

    $stmt = $db->prepare("SELECT id FROM users WHERE email = :email AND id != :user_id");
    $stmt->execute(['email' => $email, 'user_id' => $userId]);
    if ($stmt->fetch()) Response::error('This email is already in use by another account.', 409);

    $updates = [];
    $params = ['user_id' => $userId];
    if (!empty($firstName)) { $updates[] = "first_name = :first_name"; $params['first_name'] = $firstName; }
    if (!empty($lastName)) { $updates[] = "last_name = :last_name"; $params['last_name'] = $lastName; }
    if (!empty($email)) { $updates[] = "email = :email"; $params['email'] = $email; }
    if (!empty($role)) { $updates[] = "role = :role"; $params['role'] = $role; }

    if (empty($updates)) Response::error('No fields provided for update.', 400);

    $sql = "UPDATE users SET " . implode(', ', $updates) . " WHERE id = :user_id";
    $stmt = $db->prepare($sql);
    $stmt->execute($params);

    $stmt = $db->prepare("SELECT id, student_id, first_name, last_name, email, role, edubucks_balance FROM users WHERE id = :user_id");
    $stmt->execute(['user_id' => $userId]);
    $updatedUser = $stmt->fetch();

    Response::success($updatedUser, 'Profile updated successfully.');

} catch (PDOException $e) {
    error_log("Update profile error: " . $e->getMessage());
    Response::error('An error occurred.', 500);
}
