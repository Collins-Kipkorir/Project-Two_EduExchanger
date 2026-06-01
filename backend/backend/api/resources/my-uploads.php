<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];

$stmt = $conn->prepare("SELECT r.*, c.name as category_name, c.slug as category_slug 
                         FROM resources r 
                         JOIN categories c ON r.category_id = c.id 
                         WHERE r.user_id = ? 
                         ORDER BY r.created_at DESC");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$resources = [];
while ($row = $result->fetch_assoc()) {
    $resources[] = [
        'id' => $row['id'],
        'title' => $row['title'],
        'description' => $row['description'],
        'subject_code' => $row['subject_code'],
        'category' => $row['category_name'],
        'category_slug' => $row['category_slug'],
        'downloads' => $row['downloads_count'],
        'status' => $row['status'],
        'file_type' => $row['file_type'],
        'created_at' => $row['created_at']
    ];
}
$stmt->close();
$conn->close();

jsonResponse(['data' => $resources]);
