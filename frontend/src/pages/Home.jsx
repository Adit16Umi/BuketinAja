import { Link } from 'react-router-dom';

const features = [
  { icon: '🎁', title: 'Produk Berkualitas', desc: 'Buket terbaik dari bahan segar dan berkualitas premium untuk setiap momen spesial.' },
  { icon: '🚚', title: 'Pengiriman Cepat', desc: 'Layanan pengiriman tepat waktu dengan kemasan aman dan elegan.' },
  { icon: '💳', title: 'Harga Terjangkau', desc: 'Harga bersahabat tanpa mengurangi kualitas dan keindahan buket.' },
  { icon: '✨', title: 'Kustomisasi', desc: 'Bisa request desain sesuai keinginan untuk hadiah yang lebih personal.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Buat Momen Spesial dengan <span>BuketinAja</span></h1>
            <p>Bingung cari kado spesial? Kami hadir dengan berbagai pilihan buket bunga, coklat, snack, dan wisuda yang elegan. Hadiah terbaik untuk orang tersayang.</p>
            <div className="hero-actions">
              <Link to="/produk" className="btn btn-gold">Lihat Produk</Link>
              <Link to="/kontak" className="btn btn-outline" style={{ borderColor: '#fff', color: '#fff' }}>Pesan Sekarang</Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image">
              <div className="hero-image-inner">
                <span className="emoji-big">💐</span>
                <span className="hero-label">BucketinAja</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <div className="section-title">
            <h2>Kenapa BucketinAja?</h2>
            <div className="gold-line"></div>
            <p className="subtitle">Kami berkomitmen memberikan yang terbaik untuk setiap hadiah spesial Anda</p>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div className="card feature-card" key={i}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
