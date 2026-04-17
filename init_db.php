<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Silver Road - Database Setup</title>
    <style>
        body { font-family: monospace; background: #1a1a1a; color: #fff; padding: 40px; }
        h1   { color: #c0c0c0; }
        .ok  { color: #27ae60; }
        .err { color: #e74c3c; }
        .box { background: #2c2c2c; padding: 20px; border-radius: 8px; margin-top: 20px; }
        a    { color: #3498db; }
    </style>
</head>
<body>
<h1>⚙️ Silver Road — Database Setup</h1>
<div class="box">
<?php

// ── CONFIG ────────────────────────────────────────────────────────────────────
$host     = 'localhost';
$user     = 'root';
$password = '';           // XAMPP default = empty
$dbName   = 'silverroad';
$port     = 3306;

function ok($msg)  { echo "<p class='ok'>✓ $msg</p>"; }
function err($msg) { echo "<p class='err'>✗ $msg</p>"; }

// ── CONNECT (without selecting a DB first) ────────────────────────────────────
try {
    $pdo = new PDO("mysql:host=$host;port=$port;charset=utf8", $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    ok("Connected to MySQL successfully");
} catch (PDOException $e) {
    err("Could not connect to MySQL: " . $e->getMessage());
    err("→ Make sure MySQL is started in XAMPP!");
    exit();
}

// ── CREATE DATABASE ───────────────────────────────────────────────────────────
$pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbName`");
$pdo->exec("USE `$dbName`");
ok("Database '$dbName' ready");

// ── CREATE TABLES ─────────────────────────────────────────────────────────────
$tables = [

    'users' => "CREATE TABLE IF NOT EXISTS users (
        id              INT AUTO_INCREMENT PRIMARY KEY,
        name            VARCHAR(100)        NOT NULL,
        email           VARCHAR(150) UNIQUE NOT NULL,
        password        VARCHAR(255)        NOT NULL,
        phone           VARCHAR(30),
        birthday        VARCHAR(20),
        registered_date VARCHAR(30)         NOT NULL,
        created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )",

    'addresses' => "CREATE TABLE IF NOT EXISTS addresses (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        user_id    INT        NOT NULL,
        street     VARCHAR(200),
        city       VARCHAR(100),
        state      VARCHAR(100),
        zip        VARCHAR(20),
        country    VARCHAR(100),
        is_default TINYINT(1) DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )",

    'products' => "CREATE TABLE IF NOT EXISTS products (
        id             INT AUTO_INCREMENT PRIMARY KEY,
        name           VARCHAR(150)  NOT NULL,
        category       VARCHAR(50)   NOT NULL,
        price          DECIMAL(10,2) NOT NULL,
        weight         VARCHAR(30)   NOT NULL,
        description    TEXT,
        featured       TINYINT(1)    DEFAULT 0,
        stock_quantity INT           DEFAULT 100,
        created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )",

    'orders' => "CREATE TABLE IF NOT EXISTS orders (
        id                  INT AUTO_INCREMENT PRIMARY KEY,
        user_id             INT           NOT NULL,
        total_amount        DECIMAL(10,2) NOT NULL,
        status              VARCHAR(30)   DEFAULT 'pending',
        shipping_address_id INT,
        order_date          DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (shipping_address_id) REFERENCES addresses(id)
    )",

    'order_items' => "CREATE TABLE IF NOT EXISTS order_items (
        id                INT AUTO_INCREMENT PRIMARY KEY,
        order_id          INT           NOT NULL,
        product_id        INT           NOT NULL,
        quantity          INT           NOT NULL,
        price_at_purchase DECIMAL(10,2) NOT NULL,
        created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
    )",

    'contact_messages' => "CREATE TABLE IF NOT EXISTS contact_messages (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        name       VARCHAR(100) NOT NULL,
        email      VARCHAR(150) NOT NULL,
        subject    VARCHAR(200) NOT NULL,
        message    TEXT         NOT NULL,
        status     VARCHAR(30)  DEFAULT 'new',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )",

    'activity_log' => "CREATE TABLE IF NOT EXISTS activity_log (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        user_id    INT,
        action     VARCHAR(100) NOT NULL,
        details    TEXT,
        ip_address VARCHAR(50),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )"
];

foreach ($tables as $name => $sql) {
    try {
        $pdo->exec($sql);
        ok("$name table ready");
    } catch (PDOException $e) {
        err("Failed to create $name table: " . $e->getMessage());
    }
}

// ── SEED PRODUCTS ─────────────────────────────────────────────────────────────
$count = $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();

if ($count == 0) {
    $products = [
        ['1 oz Silver Bar',       'bars',   32.99,   '1 oz',   'Premium 1 oz silver bar. Perfect for beginners.',        1, 50],
        ['5 oz Silver Bar',        'bars',   159.99,  '5 oz',   'Stackable 5 oz silver bar from top refinery.',           1, 30],
        ['10 oz Silver Bar',       'bars',   319.99,  '10 oz',  'Great value 10 oz silver bar.',                         0, 20],
        ['American Silver Eagle',  'coins',  38.99,   '1 oz',   'Official US Mint silver coin. Very popular!',           1, 100],
        ['Canadian Maple Leaf',    'coins',  36.99,   '1 oz',   'Beautiful Canadian silver coin with maple design.',     1, 80],
        ['Austrian Philharmonic',  'coins',  37.99,   '1 oz',   'European silver coin with musical instruments design.', 0, 60],
        ['Buffalo Silver Round',   'rounds', 33.99,   '1 oz',   'Classic buffalo design silver round.',                  1, 70],
        ['Walking Liberty Round',  'rounds', 34.99,   '1 oz',   'Beautiful Walking Liberty design.',                    0, 50],
        ['100 oz Silver Bar',      'bars',   3099.99, '100 oz', 'Large investment bar. Best price per ounce!',           0, 5],
        ['British Britannia',      'coins',  37.49,   '1 oz',   'UK Royal Mint silver coin.',                           0, 40]
    ];

    $stmt = $pdo->prepare('INSERT INTO products (name, category, price, weight, description, featured, stock_quantity) VALUES (?, ?, ?, ?, ?, ?, ?)');
    foreach ($products as $p) {
        $stmt->execute($p);
    }
    ok("10 sample products inserted");
} else {
    ok("Products already exist, skipping seed");
}

echo "<br><p class='ok' style='font-size:18px'>🎉 Setup complete! Database is ready.</p>";
echo "<p>You can now <a href='index.html'>open the site</a> or <a href='http://localhost/phpmyadmin'>view in phpMyAdmin</a>.</p>";
echo "<p style='color:#e74c3c'><strong>Delete this file (init_db.php) after setup for security!</strong></p>";
?>
</div>
</body>
</html>
