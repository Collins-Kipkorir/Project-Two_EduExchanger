<?php
require_once __DIR__ . '/../includes/functions.php';

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$user = requireAuth();
$input = json_decode(file_get_contents('php://input'), true);

$phone = preg_replace('/[^0-9]/', '', $input['phone_number'] ?? '');
$email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
$amount = (int)($input['amount'] ?? 0);
$eb = (int)($input['eb'] ?? 0);

// Validate phone (Kenyan format: 254XXXXXXXXX)
if (strlen($phone) < 10 || strlen($phone) > 13) {
    jsonResponse(['error' => 'Invalid phone number'], 400);
}

if (!$email) {
    jsonResponse(['error' => 'Invalid email'], 400);
}

$valid = [100, 300, 800];
if (!in_array($amount, $valid)) {
    jsonResponse(['error' => 'Invalid amount'], 400);
}

// Validate EB matches the amount
$validEbMap = [100 => 100, 300 => 300, 800 => 800];
$expectedEb = $validEbMap[$amount] ?? 0;
if ($eb !== $expectedEb) {
    jsonResponse(['error' => 'Package mismatch'], 400);
}

// Live Public Key — replace with your actual key before going live
$public_key = "ISPubKey_live_PASTE_YOUR_LIVE_KEY_HERE";

// IntaSend production STK Push payload
$intasendPayload = [
    "public_key" => $public_key,
    "phone_number" => $phone,
    "email" => $email,
    "amount" => $amount,
    "currency" => "KES",
    "method" => "MPESA_STK_PUSH",
    "api_ref" => "EduBucks_TopUp",
    "test" => false
];

$ch = curl_init('https://payment.intasend.com/api/v1/payment/collection/');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode($intasendPayload),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 30,
    CURLOPT_SSL_VERIFYPEER => true,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($curlError) {
    jsonResponse(['error' => "cURL error: $curlError"], 500);
}

$result = json_decode($response, true);

echo json_encode([
    'success' => $httpCode >= 200 && $httpCode < 300,
    'intasend_response' => $result,
    'message' => 'STK Push sent to ' . $phone . '. Check M-Pesa and enter PIN to complete payment.'
]);
exit();
