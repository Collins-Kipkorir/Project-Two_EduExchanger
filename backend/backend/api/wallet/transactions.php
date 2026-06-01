<?php
require_once __DIR__ . '/../includes/functions.php';

$user = requireAuth();
$conn = getDBConnection();
$userId = $user['user_id'];

$page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
$perPage = 20;
$offset = ($page - 1) * $perPage;

$stmt = $conn->prepare("SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?");
$stmt->bind_param("iii", $userId, $perPage, $offset);
$stmt->execute();
$result = $stmt->get_result();

$transactions = [];
while ($row = $result->fetch_assoc()) {
    $transactions[] = [
        'id' => $row['id'],
        'type' => $row['type'],
        'amount' => $row['type'] === 'credit' ? $row['amount'] : -$row['amount'],
        'description' => $row['description'],
        'reference_type' => $row['reference_type'],
        'date' => date('M d, Y', strtotime($row['created_at'])),
        'created_at' => $row['created_at']
    ];
}
$stmt->close();

$countResult = $conn->query("SELECT COUNT(*) as total FROM transactions WHERE user_id = $userId");
$total = $countResult->fetch_assoc()['total'];
$conn->close();

jsonResponse([
    'data' => [
        'transactions' => $transactions,
        'pagination' => [
            'page' => $page,
            'per_page' => $perPage,
            'total' => (int)$total,
            'pages' => ceil($total / $perPage)
        ]
    ]
]);
