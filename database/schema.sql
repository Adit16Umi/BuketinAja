-- Database: bucketinaja
-- CREATE DATABASE IF NOT EXISTS bucketinaja;
-- USE bucketinaja;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(200) NOT NULL,
    harga DECIMAL(12,2) NOT NULL,
    deskripsi TEXT,
    kategori ENUM('bunga', 'coklat', 'snack', 'wisuda', 'lainnya') DEFAULT 'lainnya',
    gambar VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE payment_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    jenis VARCHAR(50) NOT NULL,
    nama_bank VARCHAR(100) DEFAULT NULL,
    nama VARCHAR(100) NOT NULL,
    nomor VARCHAR(100) NOT NULL,
    atas_nama VARCHAR(100) NOT NULL,
    icon VARCHAR(255) DEFAULT NULL,
    aktif TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    produk_id INT NOT NULL,
    jumlah INT NOT NULL DEFAULT 1,
    total_harga DECIMAL(12,2) NOT NULL,
    payment_method_id INT DEFAULT NULL,
    status ENUM('pending', 'diproses', 'selesai', 'dibatalkan') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (produk_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (payment_method_id) REFERENCES payment_methods(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE shipping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL UNIQUE,
    nama_penerima VARCHAR(100) NOT NULL,
    no_hp VARCHAR(20) NOT NULL,
    alamat TEXT NOT NULL,
    tanggal_pengiriman DATE NOT NULL,
    layanan VARCHAR(50) DEFAULT 'Reguler',
    status ENUM('diproses', 'dikirim', 'selesai') DEFAULT 'diproses',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE testimonials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    isi TEXT NOT NULL,
    rating INT DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE gallery (
    id INT AUTO_INCREMENT PRIMARY KEY,
    gambar VARCHAR(255) NOT NULL,
    caption VARCHAR(200) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert admin default (password: admin123)
INSERT INTO users (nama, email, password, role) VALUES
('Admin', 'admin@bucketinaja.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Insert sample products
INSERT INTO products (nama, harga, deskripsi, kategori, gambar) VALUES
('Buket Bunga Mawar Merah', 150000, 'Buket bunga mawar merah segar dengan wrapping elegan. Cocok untuk ungkapan cinta dan kasih sayang.', 'bunga', 'bunga-mawar.jpg'),
('Buket Bunga Matahari', 135000, 'Buket bunga matahari ceria yang cocok untuk sahabat atau ucapan selamat.', 'bunga', 'bunga-matahari.jpg'),
('Buket Coklat Belgian', 120000, 'Buket coklat Belgian premium dengan berbagai varian rasa. Manis dan elegan.', 'coklat', 'coklat-belgian.jpg'),
('Buket Coklat Ferrero', 175000, 'Buket Ferrero Rocher dengan wrapping mewah. Hadiah istimewa untuk orang tersayang.', 'coklat', 'coklat-ferrero.jpg'),
('Buket Snack Spesial', 100000, 'Buket berisi aneka snack favorit. Cocok untuk hadiah kasual dan menyenangkan.', 'snack', 'snack-spesial.jpg'),
('Buket Snack Jumbo', 200000, 'Buket snack ukuran besar dengan pilihan snack premium. Hadiah yang berkesan.', 'snack', 'snack-jumbo.jpg'),
('Buket Wisuda Mini', 180000, 'Buket wisuda ukuran mini dengan boneka dan snack. Cocok untuk selamat atas kelulusan.', 'wisuda', 'wisuda-mini.jpg'),
('Buket Wisuda Premium', 250000, 'Buket wisuda besar dengan bunga, boneka, dan snack pilihan. Hadiah wisuda terbaik.', 'wisuda', 'wisuda-premium.jpg');

-- Insert sample gallery
INSERT INTO gallery (gambar, caption) VALUES
('galeri-1.jpg', 'Buket bunga mawar merah spesial'),
('galeri-2.jpg', 'Buket coklat Ferrero Rocher'),
('galeri-3.jpg', 'Buket snack jumbo untuk pesta'),
('galeri-4.jpg', 'Buket wisuda premium'),
('galeri-5.jpg', 'Buket bunga matahari segar'),
('galeri-6.jpg', 'Buket coklat Belgian varian baru');

-- Insert sample testimonials
INSERT INTO testimonials (user_id, isi, rating) VALUES
(1, 'Pelayanan cepat dan buketnya sangat cantik! Recommended banget buat yang cari kado spesial.', 5),
(1, 'Buket bunganya segar dan wrappingnya elegan. Harganya juga terjangkau. Makasih BucketinAja!', 5),
(1, 'Pesen buket wisuda buat adik, hasilnya memuaskan! Pengiriman tepat waktu.', 4);
