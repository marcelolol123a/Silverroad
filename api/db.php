<?php
// ── DATABASE CONFIG ─────────────────────────────────────────────────────────
// If your XAMPP MySQL has a password, add it to DB_PASSWORD below

define('DB_HOST',     'localhost');
define('DB_USER',     'root');
define('DB_PASSWORD', '');           // XAMPP default = empty
define('DB_NAME',     'silverroad');
define('DB_PORT',     3306);

// ── CORS HEADERS ─────────────────────────────────────────────────────────────
// Allow frontend JavaScript to call these PHP files

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ── CREATE CONNECTION ─────────────────────────────────────────────────────────
function getDB() {
    try {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8';
        $pdo = new PDO($dsn, DB_USER, DB_PASSWORD, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false
        ]);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
        exit();
    }
}

// ── HELPER: get JSON body from request ───────────────────────────────────────
function getBody() {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

// ── HELPER: send JSON response ────────────────────────────────────────────────
function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit();
}
