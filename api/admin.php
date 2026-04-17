<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$type   = $_GET['type'] ?? '';
$db     = getDB();

if ($method !== 'GET') {
    respond(['success' => false, 'message' => 'Method not allowed'], 405);
}

// ── GET: All users ────────────────────────────────────────────────────────────
if ($type === 'users') {
    $users = $db->query('
        SELECT id, name, email, phone, registered_date, created_at
        FROM users
        ORDER BY created_at DESC
    ')->fetchAll();
    respond(['success' => true, 'users' => $users]);
}

// ── GET: Dashboard stats ──────────────────────────────────────────────────────
if ($type === 'stats') {
    $totalUsers    = $db->query('SELECT COUNT(*) AS count FROM users')->fetch()['count'];
    $totalProducts = $db->query('SELECT COUNT(*) AS count FROM products')->fetch()['count'];
    $totalOrders   = $db->query('SELECT COUNT(*) AS count FROM orders')->fetch()['count'];
    $totalRevenue  = $db->query('SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders')->fetch()['revenue'];
    $newMessages   = $db->query('SELECT COUNT(*) AS count FROM contact_messages WHERE status = "new"')->fetch()['count'];

    respond([
        'success' => true,
        'stats' => [
            'totalUsers'    => (int) $totalUsers,
            'totalProducts' => (int) $totalProducts,
            'totalOrders'   => (int) $totalOrders,
            'totalRevenue'  => (float) $totalRevenue,
            'newMessages'   => (int) $newMessages
        ]
    ]);
}

// ── GET: Contact messages ─────────────────────────────────────────────────────
if ($type === 'contact') {
    $messages = $db->query('SELECT * FROM contact_messages ORDER BY created_at DESC')->fetchAll();
    respond(['success' => true, 'messages' => $messages]);
}

// ── GET: Activity log ─────────────────────────────────────────────────────────
if ($type === 'activity') {
    $activities = $db->query('
        SELECT a.*, u.name AS user_name
        FROM activity_log a
        LEFT JOIN users u ON a.user_id = u.id
        ORDER BY a.created_at DESC
        LIMIT 100
    ')->fetchAll();
    respond(['success' => true, 'activities' => $activities]);
}

respond(['success' => false, 'message' => 'Unknown type'], 400);
