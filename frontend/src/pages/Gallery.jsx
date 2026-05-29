import { useState, useEffect } from 'react';
import { api } from '../api';

const BASE = import.meta.env.BASE_URL || '/';

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.getGallery().then((res) => {
      if (res.status === 'success') setItems(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>Memuat galeri...</div>;

  return (
    <section className="gallery-page">
      <div className="container">
        <div className="section-title">
          <h2>Galeri</h2>
          <div className="gold-line"></div>
          <p className="subtitle">Inspirasi buket dari berbagai momen spesial</p>
        </div>

        {items.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--grey)' }}>Belum ada gambar di galeri.</p>
        ) : (
          <div className="gallery-grid">
            {items.map((item) => (
              <div className="gallery-item" key={item.id} onClick={() => setSelected(item)}>
                <img src={`${BASE}images/${item.gambar}`} alt={item.caption} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {item.caption && (
                  <div className="gallery-overlay">
                    <p>{item.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {selected && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 2000, cursor: 'pointer', padding: '40px'
          }} onClick={() => setSelected(null)}>
            <div style={{
              background: 'var(--white)', borderRadius: 'var(--radius)',
              padding: '30px', maxWidth: '500px', width: '100%', textAlign: 'center'
            }}>
              <img src={`${BASE}images/${selected.gambar}`} alt={selected.caption} style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', marginBottom: '20px', borderRadius: '8px' }} />
              <h3 style={{ color: 'var(--navy)', marginBottom: '10px' }}>{selected.caption}</h3>
              <p style={{ color: 'var(--grey)', fontSize: '14px' }}>Klik di mana saja untuk menutup</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
