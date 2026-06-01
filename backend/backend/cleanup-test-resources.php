<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/config/database.php';

try {
    $db = getDB();
    
    // Delete the test resources I added (IDs 7-11)
    $db->exec("DELETE FROM resources WHERE id IN (7, 8, 9, 10, 11)");
    
    echo json_encode(['success' => true, 'message' => 'Test resources removed']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}