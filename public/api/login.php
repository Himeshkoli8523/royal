<?php
// api/login.php
session_start();
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);
$username = $data['username'] ?? '';
$password = $data['password'] ?? '';

// Load credentials
$config = require __DIR__ . '/config.php';
$valid_user = $config['admin_user'];
$valid_pass = $config['admin_pass'];

if ($username === $valid_user && $password === $valid_pass) {
    $_SESSION['admin_logged_in'] = true;
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
}
?>
