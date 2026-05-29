<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("
                SELECT s.*, o.user_id, o.status as order_status, p.nama as produk_nama
                FROM shipping s
                JOIN orders o ON s.order_id = o.id
                JOIN products p ON o.produk_id = p.id
                WHERE s.id = ?
            ");
            $stmt->execute([$id]);
            $shipping = $stmt->fetch();
            if ($shipping) {
                echo json_encode(['status' => 'success', 'data' => $shipping]);
            } else {
                http_response_code(404);
                echo json_encode(['status' => 'error', 'message' => 'Data pengiriman tidak ditemukan']);
            }
        } else {
            $orderId = isset($_GET['order_id']) ? intval($_GET['order_id']) : 0;
            if ($orderId) {
                $stmt = $pdo->prepare("
                    SELECT s.*, o.user_id, o.status as order_status, p.nama as produk_nama
                    FROM shipping s
                    JOIN orders o ON s.order_id = o.id
                    JOIN products p ON o.produk_id = p.id
                    WHERE s.order_id = ?
                ");
                $stmt->execute([$orderId]);
            } else {
                $stmt = $pdo->query("
                    SELECT s.*, o.user_id, o.status as order_status, p.nama as produk_nama
                    FROM shipping s
                    JOIN orders o ON s.order_id = o.id
                    JOIN products p ON o.produk_id = p.id
                    ORDER BY s.created_at DESC
                ");
            }
            $shippings = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $shippings]);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['order_id']) || empty($input['nama_penerima']) || empty($input['no_hp']) || empty($input['alamat']) || empty($input['tanggal_pengiriman'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Semua field pengiriman wajib diisi']);
            exit();
        }

        $stmt = $pdo->prepare("SELECT id FROM orders WHERE id = ?");
        $stmt->execute([$input['order_id']]);
        if (!$stmt->fetch()) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Pesanan tidak ditemukan']);
            exit();
        }

        $stmt = $pdo->prepare("SELECT id FROM shipping WHERE order_id = ?");
        $stmt->execute([$input['order_id']]);
        if ($stmt->fetch()) {
            http_response_code(409);
            echo json_encode(['status' => 'error', 'message' => 'Data pengiriman sudah ada untuk pesanan ini']);
            exit();
        }

        $stmt = $pdo->prepare("INSERT INTO shipping (order_id, nama_penerima, no_hp, alamat, tanggal_pengiriman, layanan) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $input['order_id'],
            $input['nama_penerima'],
            $input['no_hp'],
            $input['alamat'],
            $input['tanggal_pengiriman'],
            $input['layanan'] ?? 'Reguler'
        ]);

        echo json_encode(['status' => 'success', 'message' => 'Data pengiriman berhasil disimpan', 'id' => $pdo->lastInsertId()]);
        break;

    case 'PUT':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID pengiriman diperlukan']);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (isset($input['status'])) {
            $allowedStatuses = ['diproses', 'dikirim', 'selesai'];
            if (!in_array($input['status'], $allowedStatuses)) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Status tidak valid']);
                exit();
            }
            $stmt = $pdo->prepare("UPDATE shipping SET status=? WHERE id=?");
            $stmt->execute([$input['status'], $id]);
            echo json_encode(['status' => 'success', 'message' => 'Status pengiriman diupdate']);
        } else {
            $stmt = $pdo->prepare("UPDATE shipping SET nama_penerima=?, no_hp=?, alamat=?, tanggal_pengiriman=?, layanan=? WHERE id=?");
            $stmt->execute([
                $input['nama_penerima'],
                $input['no_hp'],
                $input['alamat'],
                $input['tanggal_pengiriman'],
                $input['layanan'] ?? 'Reguler',
                $id
            ]);
            echo json_encode(['status' => 'success', 'message' => 'Data pengiriman diupdate']);
        }
        break;

    case 'DELETE':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID pengiriman diperlukan']);
            exit();
        }
        $stmt = $pdo->prepare("DELETE FROM shipping WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['status' => 'success', 'message' => 'Data pengiriman berhasil dihapus']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method tidak diizinkan']);
}
