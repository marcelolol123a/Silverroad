<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$id     = $_GET['id']     ?? null;
$body   = getBody();
$db     = getDB();

// ── POST: Register ────────────────────────────────────────────────────────────
if ($method === 'POST' && $action === 'register') {
    $name     = trim($body['name']     ?? '');
    $email    = trim($body['email']    ?? '');
    $password = trim($body['password'] ?? '');

    if (!$name || !$email || !$password) {
        respond(['success' => false, 'message' => 'All fields are required'], 400);
    }

    // Check if email already exists
    $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        respond(['success' => false, 'message' => 'Email already registered!'], 400);
    }

    $hashed = password_hash($password, PASSWORD_BCRYPT);
    $today  = date('m/d/Y');

    $stmt = $db->prepare('INSERT INTO users (name, email, password, registered_date) VALUES (?, ?, ?, ?)');
    $stmt->execute([$name, $email, $hashed, $today]);
    $userId = $db->lastInsertId();

    // Log activity
    $db->prepare('INSERT INTO activity_log (user_id, action, details) VALUES (?, ?, ?)')
       ->execute([$userId, 'USER_REGISTERED', "New user registered: $email"]);

    respond(['success' => true, 'message' => 'Account created successfully!', 'userId' => $userId]);
}

// ── POST: Login ───────────────────────────────────────────────────────────────
if ($method === 'POST' && $action === 'login') {
    $email    = trim($body['email']    ?? '');
    $password = trim($body['password'] ?? '');

    $stmt = $db->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        respond(['success' => false, 'message' => 'Invalid email or password!'], 400);
    }

    // Get default address
    $stmt = $db->prepare('SELECT * FROM addresses WHERE user_id = ? AND is_default = 1');
    $stmt->execute([$user['id']]);
    $address = $stmt->fetch() ?: null;

    // Log activity
    $db->prepare('INSERT INTO activity_log (user_id, action, details) VALUES (?, ?, ?)')
       ->execute([$user['id'], 'USER_LOGIN', "User logged in: $email"]);

    unset($user['password']);
    respond(['success' => true, 'user' => array_merge($user, ['address' => $address])]);
}

// ── GET: Get profile ──────────────────────────────────────────────────────────
if ($method === 'GET' && $id) {
    $stmt = $db->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $user = $stmt->fetch();

    if (!$user) respond(['success' => false, 'message' => 'User not found'], 404);

    $stmt = $db->prepare('SELECT * FROM addresses WHERE user_id = ? AND is_default = 1');
    $stmt->execute([$id]);
    $address = $stmt->fetch() ?: null;

    unset($user['password']);
    respond(['success' => true, 'user' => array_merge($user, ['address' => $address])]);
}

// ── PUT: Update profile ───────────────────────────────────────────────────────
if ($method === 'PUT' && $id && $action === 'update') {
    $name     = trim($body['name']     ?? '');
    $phone    = trim($body['phone']    ?? '');
    $birthday = trim($body['birthday'] ?? '');

    $db->prepare('UPDATE users SET name = ?, phone = ?, birthday = ? WHERE id = ?')
       ->execute([$name, $phone, $birthday, $id]);

    $stmt = $db->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $user = $stmt->fetch();
    unset($user['password']);

    respond(['success' => true, 'user' => $user]);
}

// ── PUT: Update address ───────────────────────────────────────────────────────
if ($method === 'PUT' && $id && $action === 'address') {
    $street  = trim($body['street']  ?? '');
    $city    = trim($body['city']    ?? '');
    $state   = trim($body['state']   ?? '');
    $zip     = trim($body['zip']     ?? '');
    $country = trim($body['country'] ?? '');

    $stmt = $db->prepare('SELECT id FROM addresses WHERE user_id = ?');
    $stmt->execute([$id]);
    $existing = $stmt->fetch();

    if ($existing) {
        $db->prepare('UPDATE addresses SET street=?, city=?, state=?, zip=?, country=? WHERE user_id=?')
           ->execute([$street, $city, $state, $zip, $country, $id]);
    } else {
        $db->prepare('INSERT INTO addresses (user_id, street, city, state, zip, country) VALUES (?,?,?,?,?,?)')
           ->execute([$id, $street, $city, $state, $zip, $country]);
    }

    respond(['success' => true, 'message' => 'Address updated successfully']);
}

// ── PUT: Change password ──────────────────────────────────────────────────────
if ($method === 'PUT' && $id && $action === 'password') {
    $currentPassword = $body['currentPassword'] ?? '';
    $newPassword     = $body['newPassword']     ?? '';

    $stmt = $db->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $user = $stmt->fetch();

    if (!$user) respond(['success' => false, 'message' => 'User not found'], 404);

    if (!password_verify($currentPassword, $user['password'])) {
        respond(['success' => false, 'message' => 'Current password is incorrect'], 400);
    }

    $hashed = password_hash($newPassword, PASSWORD_BCRYPT);
    $db->prepare('UPDATE users SET password = ? WHERE id = ?')->execute([$hashed, $id]);

    respond(['success' => true, 'message' => 'Password updated successfully']);
}

respond(['success' => false, 'message' => 'Invalid request'], 400);
