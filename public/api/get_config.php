<?php
// get_config.php
header('Content-Type: application/json');

$file = '../../data/config.json';

if (file_exists($file)) {
    echo file_get_contents($file);
} else {
    echo json_encode(['executive_email' => '']);
}
?>
