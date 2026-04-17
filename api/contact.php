<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$body   = getBody();
$db     = getDB();

// ── POST: Submit message ──────────────────────────────────────────────────────
if ($method === 'POST') {
    $name    = trim($body['name']    ?? '');
    $email   = trim($body['email']   ?? '');
    $subject = trim($body['subject'] ?? '');
    $message = trim($body['message'] ?? '');

    if (!$name || !$email || !$subject || !$message) {
        respond(['success' => false, 'message' => 'All fields are required'], 400);
    }

    $db->prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
       ->execute([$name, $email, $subject, $message]);

    respond(['success' => true, 'message' => 'Message sent successfully']);
}

// ── GET: All messages (admin) ─────────────────────────────────────────────────
if ($method === 'GET') {
    $messages = $db->query('SELECT * FROM contact_messages ORDER BY created_at DESC')->fetchAll();
    respond(['success' => true, 'messages' => $messages]);
}

respond(['success' => false, 'message' => 'Invalid request'], 400);
