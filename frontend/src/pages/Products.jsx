import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const BASE = import.meta.env.BASE_URL || '/';

const formatPrice = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.getProducts().then((res) => {
      if (res.status === 'success') setProducts(res.data);
      setLoading(false);
    });
  }, []);

  const categories = ['bunga', 'coklat', 'snack', 'wisuda', 'lainnya'];
  const filtered = filter ? products.filter((p) => p.kategori === filter) : products;

  if (loading) return <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>Memuat produk...</div>;

  return (
    <section className="products-page">
      <div className="container">
        <div className="section-title">
          <h2>Produk Kami</h2>
          <div className="gold-line"></div>
          <p className="subtitle">Pilih buket favorit untuk momen spesial Anda</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '35px', flexWrap: 'wrap' }}>
          <button className={`btn btn-sm ${!filter ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('')}>Semua</button>
          {categories.map((cat) => (
            <button key={cat} className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(cat)}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--grey)' }}>Tidak ada produk di kategori ini.</p>
        ) : (
          <div className="products-grid">
            {filtered.map((p) => (
              <div className="card product-card" key={p.id}>
                <div className="product-img">{p.gambar ? <img src={`${BASE}images/${p.gambar}`} alt={p.nama} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🎁'}</div>
                <div className="product-body">
                  <span className="product-category">{p.kategori}</span>
                  <h3>{p.nama}</h3>
                  <p>{p.deskripsi}</p>
                  <div className="product-footer">
                    <span className="product-price">{formatPrice(p.harga)}</span>
                    <Link to="/kontak" className="btn btn-gold btn-sm">Pesan</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
