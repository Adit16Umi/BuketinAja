import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

const formatPrice = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

const statusColors = {
  pending: 'pending', diproses: 'diproses', dikirim: 'dikirim', selesai: 'selesai', dibatalkan: 'dibatalkan'
};

export default function Profile({ user, onLogout }) {
  const [orders, setOrders] = useState([]);
  const [testiForm, setTestiForm] = useState({ isi: '', rating: 5 });
  const [testiMsg, setTestiMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.getOrders(user.id).then((res) => {
      if (res.status === 'success') setOrders(res.data);
    });
  }, [user, navigate]);

  const handleTesti = async (e) => {
    e.preventDefault();
    if (!testiForm.isi) { setTestiMsg('Isi testimoni tidak boleh kosong.'); return; }
    const res = await api.createTestimonial({ user_id: user.id, isi: testiForm.isi, rating: testiForm.rating });
    if (res.status === 'success') {
      setTestiMsg('Testimoni berhasil dikirim!');
      setTestiForm({ isi: '', rating: 5 });
    } else {
      setTestiMsg(res.message || 'Gagal mengirim testimoni.');
    }
  };

  if (!user) return null;

  return (
    <section className="profile-page">
      <div className="container">
        <div className="card profile-card">
          <div className="profile-header">
            <div className="profile-avatar">{user.nama.charAt(0)}</div>
            <div className="profile-info">
              <h3>{user.nama}</h3>
              <p>{user.email}</p>
              {user.role === 'admin' && <span className="order-status" style={{ background: 'var(--gold)', color: 'var(--white)', marginTop: '8px', display: 'inline-block' }}>Admin</span>}
            </div>
            <button className="btn btn-danger btn-sm" onClick={onLogout} style={{ marginLeft: 'auto' }}>Keluar</button>
          </div>

          <h3 style={{ marginBottom: '15px', color: 'var(--navy)' }}>Pesanan Saya</h3>
          {orders.length === 0 ? (
            <p style={{ color: 'var(--grey)', marginBottom: '20px' }}>Belum ada pesanan.</p>
          ) : (
            <div className="orders-list">
              {orders.map((o) => (
                <div className="order-item" key={o.id}>
                  <div className="order-info">
                    <h4>{o.produk_nama} x{o.jumlah}</h4>
                    <p>Total: {formatPrice(o.total_harga)}</p>
                    <p style={{ fontSize: '12px' }}>ID: #{o.id} - {new Date(o.created_at).toLocaleDateString('id-ID')}</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    <span className={`order-status ${statusColors[o.status] || ''}`}>{o.status}</span>
                    {o.shipping && (
                      <Link to={`/tracking/${o.id}`} className="btn btn-outline btn-sm">Lacak</Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 style={{ margin: '30px 0 15px', color: 'var(--navy)' }}>Beri Testimoni</h3>
          {testiMsg && <div className={`alert ${testiMsg.includes('berhasil') ? 'alert-success' : 'alert-error'}`}>{testiMsg}</div>}
          <form onSubmit={handleTesti}>
            <div className="form-group">
              <label>Rating</label>
              <select value={testiForm.rating} onChange={(e) => setTestiForm({ ...testiForm, rating: Number(e.target.value) })}>
                {[5,4,3,2,1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}{'☆'.repeat(5-n)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Ulasan</label>
              <textarea value={testiForm.isi} onChange={(e) => setTestiForm({ ...testiForm, isi: e.target.value })} placeholder="Tulis pengalaman Anda..." />
            </div>
            <button type="submit" className="btn btn-primary">Kirim Testimoni</button>
          </form>
        </div>
      </div>
    </section>
  );
}
