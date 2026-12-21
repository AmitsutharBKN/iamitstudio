<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot spam guard
if (!empty($data['website'])) {
    echo json_encode(['ok' => true, 'message' => 'Message sent successfully.']);
    exit;
}

$name = trim(strip_tags((string)($data['name'] ?? '')));
$email = trim((string)($data['email'] ?? ''));
$subject = trim(strip_tags((string)($data['subject'] ?? '')));
$message = trim(strip_tags((string)($data['message'] ?? '')));

// Prevent email header injection
$name = str_replace(["\r", "\n"], ' ', $name);
$subject = str_replace(["\r", "\n"], ' ', $subject);

if ($name === '' || $email === '' || $message === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please fill in your name, email, and project details.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

$to = 'amitsuthar101@gmail.com';
$mailSubject = $subject !== ''
    ? "[iamitstudio] {$subject}"
    : "[iamitstudio] Project Inquiry from {$name}";

$bodyLines = [
    'New message from iamitstudio portfolio:',
    '----------------------------------------',
    "Name: {$name}",
    "Email: {$email}",
    'Subject: ' . ($subject !== '' ? $subject : 'Website Build'),
    '',
    'Message:',
    $message,
    '',
    '----------------------------------------',
    'Sent on: ' . date('Y-m-d H:i:s T'),
];
$body = implode("\r\n", $bodyLines);

$host = preg_replace('/[^a-zA-Z0-9.\-]/', '', (string)($_SERVER['HTTP_HOST'] ?? 'iamitstudio.local'));
$fromDomain = $host !== '' ? preg_replace('/^www\./i', '', $host) : 'iamitstudio.local';

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    "From: iamitstudio Portfolio <no-reply@{$fromDomain}>",
    "Reply-To: {$name} <{$email}>",
    'X-Mailer: PHP/' . phpversion(),
];

$sent = @mail($to, $mailSubject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Server mail could not send right now. Please email amitsuthar101@gmail.com directly.',
    ]);
    exit;
}

echo json_encode([
    'ok' => true,
    'message' => 'Message sent! Thanks for reaching out — we will reply shortly.',
]);
