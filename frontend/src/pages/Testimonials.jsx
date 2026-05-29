import { useState, useEffect } from 'react';
import { api } from '../api';

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTestimonials().then((res) => {
      if (res.status === 'success') setTestimonials(res.data);
      setLoading(false);
    });
  }, []);

  const renderStars = (rating) => '★'.repeat(rating) + '☆'.repeat(5 - rating);

  if (loading) return <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>Memuat testimoni...</div>;

  return (
    <section className="testimonials-page">
      <div className="container">
        <div className="section-title">
          <h2>Testimoni</h2>
          <div className="gold-line"></div>
          <p className="subtitle">Apa kata pelanggan tentang BucketinAja</p>
        </div>

        {testimonials.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--grey)' }}>Belum ada testimoni.</p>
        ) : (
          <div className="testimonials-grid">
            {testimonials.map((t) => (
              <div className="card testimonial-card" key={t.id}>
                <div className="quote">"</div>
                <p>{t.isi}</p>
                <div className="testimonial-author">
                  <div className="author-avatar">{t.user_nama ? t.user_nama.charAt(0) : '?'}</div>
                  <div className="author-info">
                    <h4>{t.user_nama || 'Pengguna'}</h4>
                    <div className="stars">{renderStars(t.rating)}</div>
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
