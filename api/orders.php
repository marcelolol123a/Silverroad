<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$body   = getBody();
$db     = getDB();

// ── POST: Create order ────────────────────────────────────────────────────────
if ($method === 'POST') {
    $userId            = intval($body['userId']            ?? 0);
    $items             = $body['items']                    ?? [];
    $totalAmount       = floatval($body['totalAmount']     ?? 0);
    $shippingAddressId = $body['shippingAddressId']        ?? null;

    if (!$userId || empty($items) || !$totalAmount) {
        respond(['success' => false, 'message' => 'Missing required order data'], 400);
    }

    $db->prepare('INSERT INTO orders (user_id, total_amount, shipping_address_id) VALUES (?, ?, ?)')
       ->execute([$userId, $totalAmount, $shippingAddressId]);
    $orderId = $db->lastInsertId();

    foreach ($items as $item) {
        $db->prepare('INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)')
           ->execute([$orderId, $item['productId'], $item['quantity'], $item['price']]);
    }

    $db->prepare('INSERT INTO activity_log (user_id, action, details) VALUES (?, ?, ?)')
       ->execute([$userId, 'ORDER_PLACED', "Order #$orderId placed — Total: \$$totalAmount"]);

    respond(['success' => true, 'orderId' => $orderId]);
}

// ── GET: All orders (admin) ───────────────────────────────────────────────────
if ($method === 'GET') {
    $orders = $db->query('
        SELECT o.*, u.name AS user_name, u.email AS user_email
        FROM orders o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
    ')->fetchAll();

    respond(['success' => true, 'orders' => $orders]);
}

respond(['success' => false, 'message' => 'Invalid request'], 400);
