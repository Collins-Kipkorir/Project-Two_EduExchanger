<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/config/database.php';

try {
    $db = getDB();
    $stmt = $db->query("SELECT id, title, status, category_id, user_id FROM resources ORDER BY id DESC LIMIT 10");
    $resources = $stmt->fetchAll();
    
    $stmt2 = $db->query("SELECT id, name, slug FROM categories");
    $categories = $stmt2->fetchAll();
    
    echo json_encode([
        'resources' => $resources,
        'categories' => $categories
    ]);
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}