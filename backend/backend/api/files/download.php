<?php
require_once __DIR__ . '/../includes/functions.php';

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];

if (!isset($_GET['id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Resource ID required']);
    exit;
}

$resourceId = (int)$_GET['id'];

$stmt = $conn->prepare("SELECT r.*, u.first_name, u.last_name FROM resources r JOIN users u ON r.user_id = u.id WHERE r.id = ? AND r.status = 'approved'");
$stmt->bind_param("i", $resourceId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    http_response_code(404);
    echo json_encode(['error' => 'Resource not found']);
    exit;
}

$resource = $result->fetch_assoc();
$stmt->close();

$baseDir = dirname(dirname(__DIR__));
$filePath = $baseDir . '/uploads/' . basename($resource['file_path']);

if (!file_exists($filePath)) {
    $conn->close();
    http_response_code(404);
    echo json_encode(['error' => 'File not found on server']);
    exit;
}

$stmt = $conn->prepare("INSERT INTO downloads (user_id, resource_id) VALUES (?, ?)");
$stmt->bind_param("ii", $userId, $resourceId);
$stmt->execute();
$stmt->close();
$conn->close();

header('Content-Type: ' . $resource['file_type']);
header('Content-Disposition: attachment; filename="' . $resource['file_original_name'] . '"');
header('Content-Length: ' . filesize($filePath));
readfile($filePath);
exit;
