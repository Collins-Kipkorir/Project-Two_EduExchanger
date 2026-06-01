<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/config/database.php';
require_once __DIR__ . '/api/core/JWT.php';

$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
$token = str_replace('Bearer ', '', $authHeader);
$payload = JWT::decode($token);

try {
    $db = getDB();
    $stmt = $db->query("SELECT * FROM resources ORDER BY id DESC");
    $resources = $stmt->fetchAll();
    echo json_encode(['success' => true, 'user_id' => $payload['user_id'], 'resources' => $resources]);
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}