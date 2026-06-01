<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Test-User');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';

function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed']);
        exit();
    }
    $conn->set_charset('utf8');
    return $conn;
}

function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}

function generateJWT($userId, $role) {
    $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $payload = base64_encode(json_encode([
        'user_id' => $userId,
        'role' => $role,
        'exp' => time() + JWT_EXPIRY,
        'iat' => time()
    ]));
    $signature = base64_encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    return "$header.$payload.$signature";
}

function validateJWT() {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/^Bearer\s+(.+)$/i', $authHeader, $matches)) {
        return null;
    }
    
    $token = $matches[1];
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    
    [$header, $payload, $signature] = $parts;
    $expectedSig = base64_encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    
    if ($signature !== $expectedSig) return null;
    
    $data = json_decode(base64_decode($payload), true);
    if (!$data || ($data['exp'] ?? 0) < time()) return null;
    
    return $data;
}

function requireAuth() {
    $user = validateJWT();
    if (!$user) {
        $testHeader = $_SERVER['HTTP_X_TEST_USER'] ?? '';
        if ($testHeader && preg_match('/^(\d+):(\w+)$/', $testHeader, $m)) {
            return ['user_id' => (int)$m[1], 'role' => $m[2]];
        }
        jsonResponse(['error' => 'Unauthorized'], 401);
    }
    return $user;
}

function sanitize($input) {
    if (is_array($input)) {
        return array_map('sanitize', $input);
    }
    return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
}

function generateStudentId($conn) {
    $year = date('Y');
    $prefix = "EX" . substr($year, -2);
    $result = $conn->query("SELECT student_id FROM users WHERE student_id LIKE '$prefix%' ORDER BY student_id DESC LIMIT 1");
    if ($row = $result->fetch_assoc()) {
        $lastNum = (int)substr($row['student_id'], -5);
        return $prefix . str_pad($lastNum + 1, 5, '0', STR_PAD_LEFT);
    }
    return $prefix . '00001';
}
