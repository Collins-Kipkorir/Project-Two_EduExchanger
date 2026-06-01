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
    $currentPassword = $input['current_password'] ?? '';
    $newPassword = $input['new_password'] ?? '';
    $confirmPassword = $input['confirm_password'] ?? '';

    if (empty($currentPassword)) Response::error('Current password is required.', 422);
    if (empty($newPassword) || strlen($newPassword) < 8) Response::error('New password must be at least 8 characters.', 422);
    if ($newPassword !== $confirmPassword) Response::error('New password and confirmation do not match.', 422);
    if ($currentPassword === $newPassword) Response::error('New password must be different from current password.', 422);

    $db = getDB();
    $stmt = $db->prepare("SELECT password_hash FROM users WHERE id = :user_id");
    $stmt->execute(['user_id' => $userId]);
    $user = $stmt->fetch();

    if (!password_verify($currentPassword, $user['password_hash'])) Response::error('Current password is incorrect.', 401);

    $newHash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 10]);
    $stmt = $db->prepare("UPDATE users SET password_hash = :hash WHERE id = :user_id");
    $stmt->execute(['hash' => $newHash, 'user_id' => $userId]);

    Response::success(null, 'Password changed successfully.');

} catch (PDOException $e) {
    error_log("Change password error: " . $e->getMessage());
    Response::error('An error occurred.', 500);
}
