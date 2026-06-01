<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

try {
    require_once __DIR__ . '/../includes/functions.php';
    $conn = getDBConnection();

    $conn->query("SET FOREIGN_KEY_CHECKS = 0");
    $conn->query("TRUNCATE TABLE resources");
    $conn->query("SET FOREIGN_KEY_CHECKS = 1");
    $conn->close();

    echo json_encode(["status" => "success", "message" => "Database resource rows successfully vaporized."]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
