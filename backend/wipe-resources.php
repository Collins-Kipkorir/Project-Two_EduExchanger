<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/includes/functions.php';

$conn = getDBConnection();

$conn->query("SET FOREIGN_KEY_CHECKS = 0");

$results = [];
$tables = ['downloads', 'resources'];

foreach ($tables as $table) {
    $conn->query("TRUNCATE TABLE $table");
    $results[] = "Truncated $table";
}

$conn->query("SET FOREIGN_KEY_CHECKS = 1");
$conn->close();

echo json_encode([
    'success' => true,
    'message' => 'All resources and download records wiped clean.',
    'actions' => $results
]);
