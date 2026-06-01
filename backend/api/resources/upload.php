<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];

$title = sanitize($_POST['title'] ?? '');
$description = sanitize($_POST['description'] ?? '');
$categoryId = (int)($_POST['category_id'] ?? 1);
$subjectCode = sanitize($_POST['subject_code'] ?? '');

if (empty($title) || empty($subjectCode)) {
    jsonResponse(['error' => 'Title and subject code are required'], 400);
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(['error' => 'File upload failed'], 400);
}

$file = $_FILES['file'];
$allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
                 'image/jpeg', 'image/png', 'application/msword'];
$allowedExtensions = ['pdf', 'docx', 'png', 'jpg', 'jpeg', 'doc'];

$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if (!in_array($ext, $allowedExtensions)) {
    jsonResponse(['error' => 'Invalid file type'], 400);
}

if ($file['size'] > MAX_FILE_SIZE) {
    jsonResponse(['error' => 'File too large'], 400);
}

$newFilename = 'res_' . uniqid() . '.' . $ext;
$uploadDir = UPLOAD_PATH;
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$filePath = $uploadDir . $newFilename;
if (!move_uploaded_file($file['tmp_name'], $filePath)) {
    jsonResponse(['error' => 'Failed to save file'], 500);
}

$relativePath = 'uploads/' . $newFilename;

$stmt = $conn->prepare("INSERT INTO resources (user_id, category_id, title, description, subject_code, file_path, file_original_name, file_size, file_type) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("iisssssis", $userId, $categoryId, $title, $description, $subjectCode, $relativePath, $file['name'], $file['size'], $file['type']);
$stmt->execute();
$resourceId = $stmt->insert_id;
$stmt->close();

$conn->close();

jsonResponse([
    'message' => 'Resource uploaded successfully',
    'resource_id' => $resourceId
], 201);
