<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM gallery WHERE id = ?");
            $stmt->execute([$id]);
            $item = $stmt->fetch();
            if ($item) {
                echo json_encode(['status' => 'success', 'data' => $item]);
            } else {
                http_response_code(404);
                echo json_encode(['status' => 'error', 'message' => 'Gambar tidak ditemukan']);
            }
        } else {
            $stmt = $pdo->query("SELECT * FROM gallery ORDER BY created_at DESC");
            $items = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $items]);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['gambar'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'URL gambar wajib diisi']);
            exit();
        }
        $stmt = $pdo->prepare("INSERT INTO gallery (gambar, caption) VALUES (?, ?)");
        $stmt->execute([$input['gambar'], $input['caption'] ?? '']);
        echo json_encode(['status' => 'success', 'message' => 'Gambar berhasil ditambahkan', 'id' => $pdo->lastInsertId()]);
        break;

    case 'DELETE':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID gambar diperlukan']);
            exit();
        }
        $stmt = $pdo->prepare("DELETE FROM gallery WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['status' => 'success', 'message' => 'Gambar berhasil dihapus']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method tidak diizinkan']);
}
