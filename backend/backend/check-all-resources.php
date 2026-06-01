<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/config/database.php';

try {
    $db = getDB();
    $stmt = $db->query("SELECT * FROM resources ORDER BY id DESC");
    $resources = $stmt->fetchAll();
    echo json_encode(['success' => true, 'data' => $resources]);
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}