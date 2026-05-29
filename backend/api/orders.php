<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
$userId = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("
                SELECT o.*, p.nama as produk_nama, p.harga as produk_harga, p.gambar as produk_gambar
                FROM orders o
                JOIN products p ON o.produk_id = p.id
                WHERE o.id = ?
            ");
            $stmt->execute([$id]);
            $order = $stmt->fetch();
            if ($order) {
                $stmtShip = $pdo->prepare("SELECT * FROM shipping WHERE order_id = ?");
                $stmtShip->execute([$id]);
                $order['shipping'] = $stmtShip->fetch();
                echo json_encode(['status' => 'success', 'data' => $order]);
            } else {
                http_response_code(404);
                echo json_encode(['status' => 'error', 'message' => 'Pesanan tidak ditemukan']);
            }
        } elseif ($userId) {
            $stmt = $pdo->prepare("
                SELECT o.*, p.nama as produk_nama, p.harga as produk_harga, p.gambar as produk_gambar
                FROM orders o
                JOIN products p ON o.produk_id = p.id
                WHERE o.user_id = ?
                ORDER BY o.created_at DESC
            ");
            $stmt->execute([$userId]);
            $orders = $stmt->fetchAll();
            foreach ($orders as &$order) {
                $stmtShip = $pdo->prepare("SELECT * FROM shipping WHERE order_id = ?");
                $stmtShip->execute([$order['id']]);
                $order['shipping'] = $stmtShip->fetch();
            }
            echo json_encode(['status' => 'success', 'data' => $orders]);
        } else {
            $stmt = $pdo->query("
                SELECT o.*, p.nama as produk_nama, p.harga as produk_harga, p.gambar as produk_gambar,
                       u.nama as user_nama, u.email as user_email
                FROM orders o
                JOIN products p ON o.produk_id = p.id
                JOIN users u ON o.user_id = u.id
                ORDER BY o.created_at DESC
            ");
            $orders = $stmt->fetchAll();
            foreach ($orders as &$order) {
                $stmtShip = $pdo->prepare("SELECT * FROM shipping WHERE order_id = ?");
                $stmtShip->execute([$order['id']]);
                $order['shipping'] = $stmtShip->fetch();
            }
            echo json_encode(['status' => 'success', 'data' => $orders]);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['user_id']) || empty($input['produk_id']) || empty($input['jumlah'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'User, produk, dan jumlah wajib diisi']);
            exit();
        }

        $stmt = $pdo->prepare("SELECT harga FROM products WHERE id = ?");
        $stmt->execute([$input['produk_id']]);
        $product = $stmt->fetch();

        if (!$product) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Produk tidak ditemukan']);
            exit();
        }

        $totalHarga = $product['harga'] * intval($input['jumlah']);

        $paymentMethodId = !empty($input['payment_method_id']) ? intval($input['payment_method_id']) : null;
        $stmt = $pdo->prepare("INSERT INTO orders (user_id, produk_id, jumlah, total_harga, payment_method_id) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$input['user_id'], $input['produk_id'], $input['jumlah'], $totalHarga, $paymentMethodId]);

        echo json_encode([
            'status' => 'success',
            'message' => 'Pesanan berhasil dibuat',
            'id' => $pdo->lastInsertId()
        ]);
        break;

    case 'PUT':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID pesanan diperlukan']);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        if (isset($input['status'])) {
            $stmt = $pdo->prepare("UPDATE orders SET status=? WHERE id=?");
            $stmt->execute([$input['status'], $id]);
            echo json_encode(['status' => 'success', 'message' => 'Status pesanan diupdate']);
        } else {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Status diperlukan']);
        }
        break;

    case 'DELETE':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID pesanan diperlukan']);
            exit();
        }
        $stmt = $pdo->prepare("DELETE FROM orders WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['status' => 'success', 'message' => 'Pesanan berhasil dihapus']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method tidak diizinkan']);
}
