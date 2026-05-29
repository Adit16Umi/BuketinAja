<?php
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($method) {
    case 'POST':
        if ($action === 'register') {
            $input = json_decode(file_get_contents('php://input'), true);

            if (empty($input['nama']) || empty($input['email']) || empty($input['password'])) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Nama, email, dan password wajib diisi']);
                exit();
            }

            if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Format email tidak valid']);
                exit();
            }

            if (strlen($input['password']) < 6) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Password minimal 6 karakter']);
                exit();
            }

            $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$input['email']]);
            if ($stmt->fetch()) {
                http_response_code(409);
                echo json_encode(['status' => 'error', 'message' => 'Email sudah terdaftar']);
                exit();
            }

            $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("INSERT INTO users (nama, email, password) VALUES (?, ?, ?)");
            $stmt->execute([$input['nama'], $input['email'], $hashedPassword]);

            echo json_encode(['status' => 'success', 'message' => 'Registrasi berhasil']);
        } elseif ($action === 'login') {
            $input = json_decode(file_get_contents('php://input'), true);

            if (empty($input['email']) || empty($input['password'])) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Email dan password wajib diisi']);
                exit();
            }

            $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
            $stmt->execute([$input['email']]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($input['password'], $user['password'])) {
                http_response_code(401);
                echo json_encode(['status' => 'error', 'message' => 'Email atau password salah']);
                exit();
            }

            echo json_encode([
                'status' => 'success',
                'message' => 'Login berhasil',
                'data' => [
                    'id' => $user['id'],
                    'nama' => $user['nama'],
                    'email' => $user['email'],
                    'role' => $user['role']
                ]
            ]);
        } elseif ($action === 'logout') {
            echo json_encode(['status' => 'success', 'message' => 'Logout berhasil']);
        } else {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Action tidak valid']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method tidak diizinkan']);
}
