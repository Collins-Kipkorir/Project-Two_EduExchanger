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

$stmt = $conn->prepare("SELECT file_path, file_original_name FROM resources WHERE id = ? AND status = 'approved'");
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
$conn->close();

$filePath = __DIR__ . '/../../' . $resource['file_path'];

if (!file_exists($filePath)) {
    jsonResponse(['error' => 'File not found'], 404);
}

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $filePath);
finfo_close($finfo);

header('Content-Type: ' . $mimeType);
header('Content-Disposition: attachment; filename="' . $resource['file_original_name'] . '"');
header('Content-Length: ' . filesize($filePath));
readfile($filePath);
exit();
