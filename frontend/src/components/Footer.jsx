import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>BucketinAja</h3>
            <p>Platform penjualan buket terpercaya untuk berbagai momen spesial Anda. Bunga, coklat, snack, hingga buket wisuda tersedia lengkap.</p>
          </div>
          <div className="footer-col">
            <h4>Menu</h4>
            <ul>
              <li><Link to="/">Beranda</Link></li>
              <li><Link to="/produk">Produk</Link></li>
              <li><Link to="/galeri">Galeri</Link></li>
              <li><Link to="/testimoni">Testimoni</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Layanan</h4>
            <ul>
              <li><Link to="/kontak">Pesan Sekarang</Link></li>
              <li><Link to="/login">Masuk</Link></li>
              <li><Link to="/daftar">Daftar</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Kontak</h4>
            <ul>
              <li><a href="mailto:Adit@bucketinaja.com">Adit@bucketinaja.com</a></li>
              <li><a href="tel:+6282296476213">+62 822-9647-6213</a></li>
              <li>Makassar, Indonesia</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; {new Date().getFullYear()} BucketinAja. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
