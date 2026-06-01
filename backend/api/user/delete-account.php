<?php
require_once __DIR__ . '/../includes/cors.php';
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../core/Response.php';
require_once __DIR__ . '/../core/Middleware.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed. Use POST.', 405);
}

$currentUser = Middleware::requireAuth();
$userId = (int) $currentUser['user_id'];

try {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) Response::error('Invalid JSON input.', 400);

    $password = $input['password'] ?? '';

    if (empty($password)) {
        Response::error('Current password is required to delete your account.', 400);
    }

    $db = getDB();

    $stmt = $db->prepare("SELECT password_hash FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if (!password_verify($password, $user['password_hash'])) {
        Response::error('Incorrect password.', 401);
    }

    $db->beginTransaction();

    $stmt = $db->prepare("DELETE FROM transactions WHERE user_id = ?");
    $stmt->execute([$userId]);

    $stmt = $db->prepare("DELETE FROM resources WHERE user_id = ?");
    $stmt->execute([$userId]);

    $stmt = $db->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$userId]);

    $db->commit();

    Response::success(['message' => 'Your account has been deleted successfully.']);

} catch (PDOException $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log("Delete account error: " . $e->getMessage());
    Response::error('An error occurred.', 500);
}
