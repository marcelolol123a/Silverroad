<?php
require_once 'db.php';

$method   = $_SERVER['REQUEST_METHOD'];
$id       = $_GET['id']       ?? null;
$featured = $_GET['featured'] ?? null;
$body     = getBody();
$db       = getDB();

// Cast all numeric fields so JS gets proper types
function castProduct($p) {
    $p['id']             = (int)   $p['id'];
    $p['price']          = (float) $p['price'];
    $p['featured']       = (int)   $p['featured'];
    $p['stock_quantity'] = (int)   $p['stock_quantity'];
    return $p;
}

// GET: All products or featured
if ($method === 'GET') {
    if ($featured) {
        $rows = $db->query('SELECT * FROM products WHERE featured = 1 ORDER BY id')->fetchAll();
    } else {
        $rows = $db->query('SELECT * FROM products ORDER BY id')->fetchAll();
    }
    $products = array_map('castProduct', $rows);
    respond(['success' => true, 'products' => $products]);
}

// POST: Add product
if ($method === 'POST') {
    $name          = trim($body['name']          ?? '');
    $category      = trim($body['category']      ?? '');
    $price         = floatval($body['price']      ?? 0);
    $weight        = trim($body['weight']         ?? '');
    $description   = trim($body['description']   ?? '');
    $stockQuantity = intval($body['stockQuantity'] ?? 100);

    if (!$name || !$category || !$price || !$weight) {
        respond(['success' => false, 'message' => 'Required fields missing'], 400);
    }

    $db->prepare('INSERT INTO products (name, category, price, weight, description, stock_quantity) VALUES (?, ?, ?, ?, ?, ?)')
       ->execute([$name, $category, $price, $weight, $description, $stockQuantity]);
    $productId = $db->lastInsertId();

    $db->prepare('INSERT INTO activity_log (action, details) VALUES (?, ?)')
       ->execute(['PRODUCT_ADDED', "Product added: $name"]);

    respond(['success' => true, 'productId' => $productId]);
}

// DELETE: Delete product
if ($method === 'DELETE' && $id) {
    $db->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);

    $db->prepare('INSERT INTO activity_log (action, details) VALUES (?, ?)')
       ->execute(['PRODUCT_DELETED', "Product deleted: ID $id"]);

    respond(['success' => true, 'message' => 'Product deleted']);
}

respond(['success' => false, 'message' => 'Invalid request'], 400);
