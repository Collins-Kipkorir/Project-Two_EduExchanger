<?php
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];



$search = isset($_GET['search']) ? sanitize($_GET['search']) : '';
$category = isset($_GET['category']) ? sanitize($_GET['category']) : '';

$sql = "SELECT r.*, u.first_name, u.last_name, c.name as category_name, c.slug as category_slug 
        FROM resources r 
        JOIN users u ON r.user_id = u.id 
        JOIN categories c ON r.category_id = c.id 
        WHERE r.status = 'approved'";

$params = [];
$types = "";

if ($search) {
    $sql .= " AND (r.title LIKE ? OR r.subject_code LIKE ? OR r.description LIKE ?)";
    $searchTerm = "%$search%";
    $params[] = &$searchTerm;
    $params[] = &$searchTerm;
    $params[] = &$searchTerm;
    $types .= "sss";
}

if ($category && $category !== 'all') {
    $sql .= " AND c.slug = ?";
    $params[] = &$category;
    $types .= "s";
}

$sql .= " ORDER BY r.created_at DESC";

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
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
        'file_type' => $row['file_type'],
        'uploaded_by' => $row['first_name'] . ' ' . $row['last_name'],
        'created_at' => $row['created_at']
    ];
}
$stmt->close();
$conn->close();

jsonResponse([
    'data' => ['resources' => $resources],
    'resources' => $resources
]);
