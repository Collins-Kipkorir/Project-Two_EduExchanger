<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? 'NO HEADER';
$token = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '';

echo json_encode([
    'auth_header_received' => $auth,
    'token' => $token,
    'method' => $_SERVER['REQUEST_METHOD']
]);
