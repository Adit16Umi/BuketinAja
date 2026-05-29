<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'get_products':
        $stmt = $pdo->query("SELECT * FROM products ORDER BY created_at DESC");
        echo json_encode(['status' => 'success', 'data' => $stmt->fetchAll()]);
        break;

    case 'add_product':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("INSERT INTO products (nama, harga, deskripsi, kategori, gambar) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$input['nama'], $input['harga'], $input['deskripsi'] ?? '', $input['kategori'] ?? 'lainnya', $input['gambar'] ?? '']);
        echo json_encode(['status' => 'success', 'message' => 'Produk ditambahkan']);
        break;

    case 'edit_product':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE products SET nama=?, harga=?, deskripsi=?, kategori=?, gambar=? WHERE id=?");
        $stmt->execute([$input['nama'], $input['harga'], $input['deskripsi'] ?? '', $input['kategori'] ?? 'lainnya', $input['gambar'] ?? '', $input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Produk diupdate']);
        break;

    case 'delete_product':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
        $stmt->execute([$input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Produk dihapus']);
        break;

    case 'get_orders':
        $stmt = $pdo->query("
            SELECT o.*, p.nama as produk_nama, p.harga as produk_harga, p.gambar as produk_gambar,
                   u.nama as user_nama, u.email as user_email,
                   pm.nama as payment_nama, pm.nomor as payment_nomor, pm.atas_nama as payment_atas_nama, pm.jenis as payment_jenis
            FROM orders o
            JOIN products p ON o.produk_id = p.id
            JOIN users u ON o.user_id = u.id
            LEFT JOIN payment_methods pm ON o.payment_method_id = pm.id
            ORDER BY o.created_at DESC
        ");
        $orders = $stmt->fetchAll();
        foreach ($orders as &$order) {
            $s = $pdo->prepare("SELECT * FROM shipping WHERE order_id = ?");
            $s->execute([$order['id']]);
            $order['shipping'] = $s->fetch();
        }
        echo json_encode(['status' => 'success', 'data' => $orders]);
        break;

    case 'update_order_status':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE orders SET status=? WHERE id=?");
        $stmt->execute([$input['status'], $input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Status pesanan diupdate']);
        break;

    case 'update_shipping_status':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE shipping SET status=? WHERE id=?");
        $stmt->execute([$input['status'], $input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Status pengiriman diupdate']);
        break;

    case 'get_testimonials':
        $stmt = $pdo->query("
            SELECT t.*, u.nama as user_nama FROM testimonials t
            JOIN users u ON t.user_id = u.id
            ORDER BY t.created_at DESC
        ");
        echo json_encode(['status' => 'success', 'data' => $stmt->fetchAll()]);
        break;

    case 'delete_testimonial':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("DELETE FROM testimonials WHERE id = ?");
        $stmt->execute([$input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Testimoni dihapus']);
        break;

    case 'get_gallery':
        $stmt = $pdo->query("SELECT * FROM gallery ORDER BY created_at DESC");
        echo json_encode(['status' => 'success', 'data' => $stmt->fetchAll()]);
        break;

    case 'add_gallery':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("INSERT INTO gallery (gambar, caption) VALUES (?, ?)");
        $stmt->execute([$input['gambar'], $input['caption'] ?? '']);
        echo json_encode(['status' => 'success', 'message' => 'Gambar ditambahkan']);
        break;

    case 'delete_gallery':
        if ($method !== 'POST') {
            http_response_code(405);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("DELETE FROM gallery WHERE id = ?");
        $stmt->execute([$input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Gambar dihapus']);
        break;

    case 'get_payment_methods':
        $stmt = $pdo->query("SELECT * FROM payment_methods ORDER BY jenis, id");
        echo json_encode(['status' => 'success', 'data' => $stmt->fetchAll()]);
        break;

    case 'add_payment_method':
        if ($method !== 'POST') { http_response_code(405); exit(); }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("INSERT INTO payment_methods (jenis, nama_bank, nama, nomor, atas_nama, icon) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$input['jenis'], $input['nama_bank'] ?? null, $input['nama'], $input['nomor'], $input['atas_nama'], $input['icon'] ?? null]);
        echo json_encode(['status' => 'success', 'message' => 'Metode pembayaran ditambahkan']);
        break;

    case 'edit_payment_method':
        if ($method !== 'POST') { http_response_code(405); exit(); }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE payment_methods SET jenis=?, nama_bank=?, nama=?, nomor=?, atas_nama=?, icon=? WHERE id=?");
        $stmt->execute([$input['jenis'], $input['nama_bank'] ?? null, $input['nama'], $input['nomor'], $input['atas_nama'], $input['icon'] ?? null, $input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Metode pembayaran diupdate']);
        break;

    case 'delete_payment_method':
        if ($method !== 'POST') { http_response_code(405); exit(); }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("DELETE FROM payment_methods WHERE id = ?");
        $stmt->execute([$input['id']]);
        echo json_encode(['status' => 'success', 'message' => 'Metode pembayaran dihapus']);
        break;

    default:
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Action tidak valid']);
}
