<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../core/Response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed. Use POST.', 405);
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) Response::error('Invalid JSON input.', 400);

    $token = trim($input['token'] ?? '');
    $newPassword = $input['new_password'] ?? '';

    if (empty($token)) {
        Response::error('Reset token is required.', 400);
    }

    if (empty($newPassword)) {
        Response::error('New password is required.', 400);
    }

    if (strlen($newPassword) < 8) {
        Response::error('Password must be at least 8 characters.', 400);
    }

    $db = getDB();

    $stmt = $db->prepare("SELECT email FROM password_resets WHERE token = :token AND expires_at > NOW()");
    $stmt->execute(['token' => $token]);
    $reset = $stmt->fetch();

    if (!$reset) {
        Response::error('Invalid or expired reset token.', 400);
    }

    $email = $reset['email'];

    $passwordHash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 10]);

    $stmt = $db->prepare("UPDATE users SET password_hash = :password_hash WHERE email = :email");
    $stmt->execute(['password_hash' => $passwordHash, 'email' => $email]);

    $stmt = $db->prepare("DELETE FROM password_resets WHERE email = :email");
    $stmt->execute(['email' => $email]);

    Response::success(['message' => 'Password reset successfully! You can now login with your new password.']);

} catch (PDOException $e) {
    error_log("Reset password error: " . $e->getMessage());
    Response::error('An error occurred. Please try again.', 500);
}
