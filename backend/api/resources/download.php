<?php
require_once __DIR__ . '/../includes/functions.php';

$user = requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$resourceId = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if (!$resourceId) {
    jsonResponse(['error' => 'Resource ID required'], 400);
}

$conn = getDBConnection();
$userId = $user['user_id'];

// 1. Check downloader has enough balance
$balResult = $conn->query("SELECT edubucks_balance FROM users WHERE id = $userId");
$balRow = $balResult->fetch_assoc();

if (!$balRow || (int)$balRow['edubucks_balance'] < 20) {
    $conn->close();
    http_response_code(403);
    echo json_encode(['error' => 'Insufficient EduBucks balance']);
    exit();
}

// 2. Fetch resource and its uploader
$stmt = $conn->prepare("SELECT id, user_id AS uploader_id, file_path, file_original_name FROM resources WHERE id = ? AND status = 'approved'");
$stmt->bind_param("i", $resourceId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    jsonResponse(['error' => 'Resource not found'], 404);
}

$resource = $result->fetch_assoc();
$stmt->close();

$uploaderId = (int)$resource['uploader_id'];
$filePath = __DIR__ . '/../../' . $resource['file_path'];

if (!file_exists($filePath)) {
    $conn->close();
    jsonResponse(['error' => 'File not found'], 404);
}

// 3. Deduct 20 EB from downloader
$conn->query("UPDATE users SET edubucks_balance = edubucks_balance - 20 WHERE id = $userId");

// 4. Credit uploader +20 EB (only if different user)
if ($uploaderId !== $userId) {
    $conn->query("UPDATE users SET edubucks_balance = edubucks_balance + 20 WHERE id = $uploaderId");
}

// 5. Record transactions
$now = date('Y-m-d H:i:s');

$stmt = $conn->prepare("INSERT INTO transactions (user_id, type, amount, description, created_at) VALUES (?, 'withdrawal', 20, ?, ?)");
$desc = "Downloaded resource #$resourceId";
$stmt->bind_param("iss", $userId, $desc, $now);
$stmt->execute();
$stmt->close();

if ($uploaderId !== $userId) {
    $stmt = $conn->prepare("INSERT INTO transactions (user_id, type, amount, description, created_at) VALUES (?, 'earning', 20, ?, ?)");
    $desc = "Resource #$resourceId was downloaded";
    $stmt->bind_param("iss", $uploaderId, $desc, $now);
    $stmt->execute();
    $stmt->close();
}

// 6. Track download
$stmt = $conn->prepare("INSERT INTO downloads (resource_id, user_id) VALUES (?, ?)");
$stmt->bind_param("ii", $resourceId, $userId);
$stmt->execute();
$stmt->close();

$conn->close();

// 7. Serve the file
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $filePath);
finfo_close($finfo);

header('Content-Type: ' . $mimeType);
header('Content-Disposition: attachment; filename="' . $resource['file_original_name'] . '"');
header('Content-Length: ' . filesize($filePath));
readfile($filePath);
exit();
