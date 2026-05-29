import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

const formatPrice = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

export default function Tracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getShipping(id).then((res) => {
      if (res.status === 'success') setOrder(res.data);
      setLoading(false);
    });
  }, [id]);

  const steps = [
    { key: 'diproses', label: 'Diproses' },
    { key: 'dikirim', label: 'Dikirim' },
    { key: 'selesai', label: 'Selesai' },
  ];

  const currentStatus = order?.status || 'diproses';
  const currentIdx = steps.findIndex((s) => s.key === currentStatus);

  if (loading) return <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>Memuat data pengiriman...</div>;

  if (!order) {
    return (
      <section className="tracking-page">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="card tracking-card">
            <h2 style={{ color: 'var(--navy)', marginBottom: '15px' }}>Data Tidak Ditemukan</h2>
            <p style={{ color: 'var(--grey)', marginBottom: '25px' }}>Data pengiriman untuk pesanan ini tidak ditemukan atau belum diinput.</p>
            <Link to="/profil" className="btn btn-primary">Kembali ke Profil</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="tracking-page">
      <div className="container">
        <div className="section-title">
          <h2>Lacak Pengiriman</h2>
          <div className="gold-line"></div>
          <p className="subtitle">Pantau status pengiriman pesanan Anda</p>
        </div>

        <div className="card tracking-card">
          <h3 style={{ color: 'var(--navy)', marginBottom: '20px', textAlign: 'center' }}>Pesanan #{order.order_id}</h3>

          <div style={{ marginBottom: '25px', padding: '16px', background: 'var(--grey-bg)', borderRadius: '8px' }}>
            <p><strong style={{ color: 'var(--navy)' }}>Produk:</strong> {order.produk_nama}</p>
            <p><strong style={{ color: 'var(--navy)' }}>Penerima:</strong> {order.nama_penerima}</p>
            <p><strong style={{ color: 'var(--navy)' }}>Alamat:</strong> {order.alamat}</p>
            <p><strong style={{ color: 'var(--navy)' }}>Tanggal Kirim:</strong> {new Date(order.tanggal_pengiriman).toLocaleDateString('id-ID')}</p>
            <p><strong style={{ color: 'var(--navy)' }}>Layanan:</strong> {order.layanan}</p>
          </div>

          <div className="tracking-steps">
            {steps.map((step, i) => (
              <div key={step.key} className={`tracking-step ${i === currentIdx ? 'active' : ''} ${i < currentIdx ? 'completed' : ''}`}>
                <div className="step-indicator">{i < currentIdx ? '✓' : i + 1}</div>
                <span className="step-label">{step.label}</span>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <p style={{ color: 'var(--grey)', fontSize: '14px', marginBottom: '15px' }}>
              Status saat ini: <strong style={{ color: 'var(--navy)', textTransform: 'uppercase' }}>{currentStatus}</strong>
            </p>
            <Link to="/profil" className="btn btn-primary">Kembali ke Profil</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
