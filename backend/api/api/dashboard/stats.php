<?php
require_once __DIR__ . '/../includes/functions.php';

$user = requireAuth();
$conn = getDBConnection();

$stmt = $conn->prepare("SELECT edubucks_balance FROM users WHERE id = ?");
$stmt->bind_param("i", $user['user_id']);
$stmt->execute();
$result = $stmt->get_result();
$userData = $result->fetch_assoc();
$stmt->close();

$userId = $user['user_id'];

$uploadsResult = $conn->query("SELECT COUNT(*) as count FROM resources WHERE user_id = $userId AND status = 'approved'");
$uploads = $uploadsResult->fetch_assoc()['count'] ?? 0;

$downloadsResult = $conn->query("SELECT COALESCE(SUM(downloads_count), 0) as count FROM resources WHERE user_id = $userId");
$downloads = $downloadsResult->fetch_assoc()['count'] ?? 0;

$conn->close();

jsonResponse([
    'data' => [
        'edubucks_balance' => $userData['edubucks_balance'] ?? 0,
        'uploads' => (int)$uploads,
        'downloads' => (int)$downloads
    ]
]);
