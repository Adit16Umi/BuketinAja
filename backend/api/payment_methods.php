<?php
require_once __DIR__ . '/../config/database.php';

$stmt = $pdo->query("SELECT * FROM payment_methods WHERE aktif = 1 ORDER BY jenis, id");
$items = $stmt->fetchAll();

echo json_encode(['status' => 'success', 'data' => $items]);
