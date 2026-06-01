<?php
header('Content-Type: application/json');
require_once __DIR__ . '/api/config/database.php';

try {
    $db = getDB();
    
    // Add more sample resources
    $sampleResources = [
        ['title' => 'Introduction to Algorithms', 'subject_code' => 'CS101', 'user_id' => 3],
        ['title' => 'Database Management Systems', 'subject_code' => 'CS201', 'user_id' => 3],
        ['title' => 'Calculus I Lecture Notes', 'subject_code' => 'MATH101', 'user_id' => 5],
        ['title' => 'Physics Past Papers 2024', 'subject_code' => 'PHY101', 'user_id' => 5],
        ['title' => 'Data Structures Tutorial', 'subject_code' => 'CS102', 'user_id' => 3],
    ];
    
    foreach ($sampleResources as $res) {
        $stmt = $db->prepare("INSERT INTO resources (user_id, title, subject_code, category_id, file_path, status) VALUES (:user_id, :title, :subject_code, 1, 'uploads/test.pdf', 'approved')");
        $stmt->execute($res);
    }
    
    echo json_encode(['success' => true, 'message' => 'Sample resources added']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}