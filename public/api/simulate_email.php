<?php
// api/simulate_email.php
// Fallback script if PHPMailer is missing

$emailDir = '../../data/emails/';
if (!file_exists($emailDir)) {
    mkdir($emailDir, 0777, true);
}

// Generate CSV Content (re-using variables from main script)
$csv = "Date,Name,Email,Phone,Context,ID\n";
if (isset($leads)) {
    foreach ($leads as $lead) {
        $name = str_replace('"', '""', $lead['name'] ?? '');
        $context = str_replace('"', '""', $lead['context'] ?? '');
        $csv .= "{$lead['date']},\"{$name}\",{$lead['email']},{$lead['phone']},\"{$context}\",{$lead['id']}\n";
    }
}

// Save Simulation File
$subject = 'Luxury Blog Leads Report - ' . date('Y-m-d H:i:s');
$filename = 'email_simulated_' . date('Y-m-d_H-i-s') . '.txt';
$content = "To: $executive_email\n";
$content .= "Subject: $subject\n";
$content .= "From: no-reply@aura-consultancy.com\n";
$content .= "----------------------------------------\n";
$content .= "FAILSAFE MODE: Composer/PHPMailer was missing, so email was simulated.\n";
$content .= "Attached CSV Content:\n\n";
$content .= $csv;

if (file_put_contents($emailDir . $filename, $content)) {
    echo json_encode([
        'success' => true, 
        'message' => 'PHPMailer missing. Reverted to Simulation. Saved to: data/emails/' . $filename
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to simulate email.']);
}
?>
