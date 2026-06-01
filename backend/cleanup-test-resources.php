<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/includes/functions.php';

$conn = getDBConnection();

try {
    $conn->query("SET FOREIGN_KEY_CHECKS = 0");

    $tables = ['downloads', 'resources', 'transactions'];
    $results = [];

    foreach ($tables as $table) {
        $conn->query("TRUNCATE TABLE $table");
        $results[] = "Truncated $table";
    }

    $conn->query("SET FOREIGN_KEY_CHECKS = 1");

    $conn->close();

    echo json_encode([
        'success' => true,
        'message' => 'Test data cleaned successfully',
        'actions' => $results
    ]);
} catch (Exception $e) {
    $conn->query("SET FOREIGN_KEY_CHECKS = 1");
    $conn->close();
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
