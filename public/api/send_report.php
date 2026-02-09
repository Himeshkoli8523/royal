<?php
// api/send_report.php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Since Composer failed, we manually load the files
if (file_exists('../../vendor/phpmailer/PHPMailer.php')) {
    require '../../vendor/phpmailer/Exception.php';
    require '../../vendor/phpmailer/PHPMailer.php';
    require '../../vendor/phpmailer/SMTP.php';
} else {
    // Fallback: If downloads failed, revert to simulation mode
    require 'simulate_email.php';
    exit;
}

header('Content-Type: application/json');
session_start();

if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

// --- Configuration ---
$file = '../../data/leads.json';
$configFile = '../../data/config.json';
$executive_email = 'admin@example.com'; // Default fallback

// Load Config
if (file_exists($configFile)) {
    $config = json_decode(file_get_contents($configFile), true);
    if (!empty($config['executive_email'])) {
        $executive_email = $config['executive_email'];
    }
}

// Check Data
if (!file_exists($file)) {
    echo json_encode(['success' => false, 'message' => 'No leads data found']);
    exit;
}

$leads = json_decode(file_get_contents($file), true);

if (empty($leads)) {
    echo json_encode(['success' => false, 'message' => 'No leads to send']);
    exit;
}

// Generate CSV Content
$csv = "ID,Date,Name,Email,Phone\n";
foreach ($leads as $lead) {
    $name = str_replace('"', '""', $lead['name'] ?? '');
    $csv .= "{$lead['id']},{$lead['date']},\"{$name}\",{$lead['email']},{$lead['phone']}\n";
}

// Initialize PHPMailer
$mail = new PHPMailer(true);

try {
    // Server settings
    $config = require __DIR__ . '/config.php';

    $mail->isSMTP();                                            
    $mail->Host       = $config['smtp_host'];                     
    $mail->SMTPAuth   = true;                                   
    $mail->Username   = $config['smtp_user'];                     
    $mail->Password   = $config['smtp_pass'];                    
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;            
    $mail->Port       = $config['smtp_port'];                                    

    // Recipients
    $mail->setFrom($config['smtp_user'], 'Luxury Blog Admin');
    $mail->addAddress($executive_email);     // Send TO the Executive Email configured in Admin Panel
    $mail->addReplyTo($config['smtp_user'], 'Luxury Blog');

    // Attachments
    $mail->addStringAttachment($csv, 'leads_report.csv');   

    // Content
    $mail->isHTML(true);                                  
    $mail->Subject = 'Luxury Blog Leads Report - ' . date('Y-m-d');
    $mail->Body    = 'Please find the attached leads report (CSV).<br>Total Leads: ' . count($leads);
    $mail->AltBody = 'Please find the attached leads report (CSV). Total Leads: ' . count($leads);

    $mail->send();
    echo json_encode(['success' => true, 'message' => 'Report sent successfully via SMTP!']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => "Message could not be sent. Mailer Error: {$mail->ErrorInfo}"]);
}
?>
