<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("
                SELECT t.*, u.nama as user_nama 
                FROM testimonials t 
                JOIN users u ON t.user_id = u.id 
                WHERE t.id = ?
            ");
            $stmt->execute([$id]);
            $testimonial = $stmt->fetch();
            if ($testimonial) {
                echo json_encode(['status' => 'success', 'data' => $testimonial]);
            } else {
                http_response_code(404);
                echo json_encode(['status' => 'error', 'message' => 'Testimoni tidak ditemukan']);
            }
        } else {
            $stmt = $pdo->query("
                SELECT t.*, u.nama as user_nama 
                FROM testimonials t 
                JOIN users u ON t.user_id = u.id 
                ORDER BY t.created_at DESC
            ");
            $testimonials = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $testimonials]);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['user_id']) || empty($input['isi'])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'User dan isi testimoni wajib diisi']);
            exit();
        }

        $stmt = $pdo->prepare("INSERT INTO testimonials (user_id, isi, rating) VALUES (?, ?, ?)");
        $stmt->execute([
            $input['user_id'],
            $input['isi'],
            $input['rating'] ?? 5
        ]);

        echo json_encode(['status' => 'success', 'message' => 'Testimoni berhasil ditambahkan', 'id' => $pdo->lastInsertId()]);
        break;

    case 'DELETE':
        if (!$id) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID testimoni diperlukan']);
            exit();
        }
        $stmt = $pdo->prepare("DELETE FROM testimonials WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['status' => 'success', 'message' => 'Testimoni berhasil dihapus']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method tidak diizinkan']);
}
