<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');

require_once __DIR__ . '/../includes/functions.php';

try {
    $conn = getDBConnection();

    $conn->query("SET FOREIGN_KEY_CHECKS = 0");

    $tables = ['downloads', 'resources'];
    $results = [];

    foreach ($tables as $table) {
        $conn->query("TRUNCATE TABLE $table");
        $results[] = "Truncated `$table`";
    }

    $conn->query("SET FOREIGN_KEY_CHECKS = 1");
    $conn->close();

    echo json_encode([
        'success' => true,
        'message' => 'All test rows cleared.',
        'actions' => $results
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to clear tables.'
    ]);
}
