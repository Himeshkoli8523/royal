<?php
// submit_lead.php

// Ensure we are sending JSON response
header('Content-Type: application/json');

// Get POST data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!isset($data['email'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email is required']);
    exit;
}

$email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
$name = isset($data['name']) ? strip_tags($data['name']) : 'Anonymous';
$phone = isset($data['phone']) ? strip_tags($data['phone']) : 'Not provided';
$context = isset($data['context']) ? $data['context'] : 'unknown';
$timestamp = date('Y-m-d H:i:s');

// Basic Validation
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email format']);
    exit;
}

$lead = [
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'context' => $context,
    'date' => $timestamp,
    'id' => uniqid()
];

$file = '../../data/leads.json';
$leads = [];

if (file_exists($file)) {
    $json = file_get_contents($file);
    $leads = json_decode($json, true);
    if (!is_array($leads)) $leads = [];
}

// Check duplicates (optional)
foreach ($leads as $l) {
    if ($l['email'] === $email) {
        // Update context or just return success
        echo json_encode(['success' => true, 'message' => 'Email already registered']);
        exit;
    }
}

$leads[] = $lead;

if (file_put_contents($file, json_encode($leads, JSON_PRETTY_PRINT))) {
    echo json_encode(['success' => true, 'message' => 'Welcome to the inner circle']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error saving data']);
}
?>
