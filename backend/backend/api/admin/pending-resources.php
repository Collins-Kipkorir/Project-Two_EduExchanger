<?php
require_once __DIR__ . '/../includes/functions.php';

$user = requireAuth();

if ($user['role'] !== 'admin') {
    jsonResponse(['error' => 'Unauthorized'], 403);
}

$conn = getDBConnection();

$result = $conn->query("SELECT r.*, u.first_name, u.last_name, u.student_id, c.name as category_name
                         FROM resources r 
                         JOIN users u ON r.user_id = u.id 
                         JOIN categories c ON r.category_id = c.id
                         WHERE r.status = 'pending' 
                         ORDER BY r.created_at ASC");

$resources = [];
while ($row = $result->fetch_assoc()) {
    $resources[] = [
        'id' => $row['id'],
        'title' => $row['title'],
        'description' => $row['description'],
        'subject_code' => $row['subject_code'],
        'file_original_name' => $row['file_original_name'],
        'file_path' => $row['file_path'],
        'download_url' => '/api/files/' . $row['id'],
        'category_name' => $row['category_name'],
        'first_name' => $row['first_name'],
        'last_name' => $row['last_name'],
        'student_id' => $row['student_id'],
        'created_at' => $row['created_at']
    ];
}
$conn->close();

jsonResponse([
    'success' => true,
    'data' => [
        'pending_resources' => $resources
    ]
]);
