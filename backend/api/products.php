<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
            $stmt->execute([$id]);
            $product = $stmt->fetch();
            if ($product) {
                echo json_encode(['status' => 'success', 'data' => $product]);
            } else {
                http_response_code(404);
                echo json_encode(['status' => 'error', 'message' => 'Produk tidak ditemukan']);
            }
        } else {
            $stmt = $pdo->query("SELECT * FROM products ORDER BY created_at DESC");
            $products = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $products]);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['nama']) || empty($input['harga'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Nama dan harga produk wajib diisi']);
            exit();
        }
        $stmt = $pdo->prepare("INSERT INTO products (nama, harga, deskripsi, kategori, gambar) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([
            $input['nama'],
            $input['harga'],
            $input['deskripsi'] ?? '',
            $input['kategori'] ?? 'lainnya',
            $input['gambar'] ?? ''
        ]);
        echo json_encode(['status' => 'success', 'message' => 'Produk berhasil ditambahkan', 'id' => $pdo->lastInsertId()]);
        break;

    case 'PUT':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID produk diperlukan']);
            exit();
        }
        $input = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("UPDATE products SET nama=?, harga=?, deskripsi=?, kategori=?, gambar=? WHERE id=?");
        $stmt->execute([
            $input['nama'],
            $input['harga'],
            $input['deskripsi'] ?? '',
            $input['kategori'] ?? 'lainnya',
            $input['gambar'] ?? '',
            $id
        ]);
        echo json_encode(['status' => 'success', 'message' => 'Produk berhasil diupdate']);
        break;

    case 'DELETE':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID produk diperlukan']);
            exit();
        }
        $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['status' => 'success', 'message' => 'Produk berhasil dihapus']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method tidak diizinkan']);
}
