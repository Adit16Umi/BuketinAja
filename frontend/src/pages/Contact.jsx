import { useState, useEffect } from 'react';
import { api } from '../api';

const formatPrice = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

export default function Contact({ user }) {
  const [products, setProducts] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    produk_id: '', jumlah: 1,
    nama_penerima: '', no_hp: '', alamat: '', tanggal_pengiriman: '',
    layanan: 'Reguler', payment_method_id: ''
  });

  useEffect(() => {
    api.getProducts().then((res) => {
      if (res.status === 'success') setProducts(res.data);
    });
    api.getPaymentMethods().then((res) => {
      if (res.status === 'success') setPaymentMethods(res.data);
    });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!user) {
      setMessage({ type: 'error', text: 'Silakan login terlebih dahulu untuk melakukan pemesanan.' });
      return;
    }

    if (!form.produk_id) {
      setMessage({ type: 'error', text: 'Pilih produk yang ingin dipesan.' });
      return;
    }
    if (form.jumlah < 1) {
      setMessage({ type: 'error', text: 'Jumlah minimal 1.' });
      return;
    }
    if (!form.nama_penerima || !form.no_hp || !form.alamat || !form.tanggal_pengiriman) {
      setMessage({ type: 'error', text: 'Semua field pengiriman wajib diisi.' });
      return;
    }

    if (!form.payment_method_id) {
      setMessage({ type: 'error', text: 'Pilih metode pembayaran.' });
      return;
    }

    setLoading(true);
    try {
      const orderRes = await api.createOrder({
        user_id: user.id,
        produk_id: form.produk_id,
        jumlah: form.jumlah,
        payment_method_id: form.payment_method_id,
      });

      if (orderRes.status === 'success') {
        await api.createShipping({
          order_id: orderRes.id,
          nama_penerima: form.nama_penerima,
          no_hp: form.no_hp,
          alamat: form.alamat,
          tanggal_pengiriman: form.tanggal_pengiriman,
          layanan: form.layanan,
        });
        setMessage({ type: 'success', text: `Pesanan berhasil! ID Pesanan: ${orderRes.id}. Silakan lakukan pembayaran dan hubungi kami untuk konfirmasi.` });
        setForm({ produk_id: '', jumlah: 1, nama_penerima: '', no_hp: '', alamat: '', tanggal_pengiriman: '', layanan: 'Reguler', payment_method_id: '' });
        setStep(1);
      } else {
        setMessage({ type: 'error', text: orderRes.message || 'Gagal membuat pesanan.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Terjadi kesalahan. Silakan coba lagi.' });
    }
    setLoading(false);
  };

  const selectedProduct = products.find((p) => p.id == form.produk_id);
  const total = selectedProduct ? selectedProduct.harga * form.jumlah : 0;

  return (
    <section className="contact-page">
      <div className="container">
        <div className="section-title">
          <h2>Pesan Sekarang</h2>
          <div className="gold-line"></div>
          <p className="subtitle">Isi form di bawah untuk memesan buket impian Anda</p>
        </div>

        {message.text && <div className={`alert alert-${message.type}`} style={{ maxWidth: '800px', margin: '0 auto 25px' }}>{message.text}</div>}

        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--grey-light)' }}>
            <button
              onClick={() => setStep(1)}
              style={{
                flex: 1, padding: '16px', border: 'none', background: step === 1 ? 'var(--navy)' : 'transparent',
                color: step === 1 ? 'var(--white)' : 'var(--grey)', fontWeight: 600, cursor: 'pointer', fontSize: '14px'
              }}
            >1. Pilih Produk</button>
            <button
              onClick={() => setStep(2)}
              style={{
                flex: 1, padding: '16px', border: 'none', background: step === 2 ? 'var(--navy)' : 'transparent',
                color: step === 2 ? 'var(--white)' : 'var(--grey)', fontWeight: 600, cursor: 'pointer', fontSize: '14px'
              }}
            >2. Data Pengiriman</button>
            <button
              onClick={() => setStep(3)}
              style={{
                flex: 1, padding: '16px', border: 'none', background: step === 3 ? 'var(--navy)' : 'transparent',
                color: step === 3 ? 'var(--white)' : 'var(--grey)', fontWeight: 600, cursor: 'pointer', fontSize: '14px'
              }}
            >3. Pembayaran</button>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '30px' }}>
            {step === 1 && (
              <>
                <div className="form-group">
                  <label>Pilih Produk</label>
                  <select name="produk_id" value={form.produk_id} onChange={handleChange} required>
                    <option value="">-- Pilih Produk --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.nama} - {formatPrice(p.harga)}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Jumlah</label>
                  <input type="number" name="jumlah" value={form.jumlah} min="1" onChange={handleChange} required />
                </div>
                {selectedProduct && (
                  <div style={{ padding: '16px', background: 'var(--grey-bg)', borderRadius: '8px', marginBottom: '20px' }}>
                    <p style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: '5px' }}>{selectedProduct.nama}</p>
                    <p style={{ color: 'var(--grey)', fontSize: '14px', marginBottom: '5px' }}>{selectedProduct.deskripsi}</p>
                    <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--gold)' }}>{formatPrice(total)}</p>
                  </div>
                )}
                <button type="button" className="btn btn-primary" onClick={() => setStep(2)} style={{ width: '100%' }}>
                  Lanjut ke Pengiriman
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="form-group">
                  <label>Nama Penerima</label>
                  <input type="text" name="nama_penerima" value={form.nama_penerima} onChange={handleChange} placeholder="Nama lengkap penerima" required />
                </div>
                <div className="form-group">
                  <label>No. HP Penerima</label>
                  <input type="tel" name="no_hp" value={form.no_hp} onChange={handleChange} placeholder="08xxxxxxxxxx" required />
                </div>
                <div className="form-group">
                  <label>Alamat Lengkap</label>
                  <textarea name="alamat" value={form.alamat} onChange={handleChange} placeholder="Jalan, kota, kode pos" required />
                </div>
                <div className="form-group">
                  <label>Tanggal Pengiriman</label>
                  <input type="date" name="tanggal_pengiriman" value={form.tanggal_pengiriman} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Layanan Pengiriman</label>
                  <select name="layanan" value={form.layanan} onChange={handleChange}>
                    <option value="Reguler">Reguler (3-5 hari)</option>
                    <option value="Express">Express (1-2 hari)</option>
                    <option value="Same Day">Same Day</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Kembali</button>
                  <button type="button" className="btn btn-primary" onClick={() => setStep(3)} style={{ flex: 1 }}>
                    Lanjut ke Pembayaran
                  </button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ color: 'var(--navy)', marginBottom: '15px', fontSize: '18px' }}>Pilih Metode Pembayaran</h3>
                  {paymentMethods.length === 0 ? (
                    <p style={{ color: 'var(--grey)' }}>Belum ada metode pembayaran tersedia.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {paymentMethods.map((pm) => (
                        <label
                          key={pm.id}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '15px', padding: '15px',
                            border: form.payment_method_id == pm.id ? '2px solid var(--gold)' : '2px solid var(--grey-light)',
                            borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s',
                            background: form.payment_method_id == pm.id ? 'rgba(201,160,78,0.05)' : 'var(--white)'
                          }}
                        >
                          <input
                            type="radio"
                            name="payment_method_id"
                            value={pm.id}
                            checked={form.payment_method_id == pm.id}
                            onChange={(e) => setForm({ ...form, payment_method_id: e.target.value })}
                            style={{ accentColor: 'var(--gold)' }}
                          />
                          <div>
                            <strong style={{ color: 'var(--navy)', display: 'block' }}>{pm.nama}</strong>
                            <small style={{ color: 'var(--grey)' }}>{pm.nomor} a.n. {pm.atas_nama}</small>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                {selectedProduct && (
                  <div style={{ padding: '16px', background: 'var(--grey-bg)', borderRadius: '8px', marginBottom: '20px' }}>
                    <p style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: '5px' }}>{selectedProduct.nama} x {form.jumlah}</p>
                    <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--gold)' }}>{formatPrice(total)}</p>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>Kembali</button>
                  <button type="submit" className="btn btn-gold" disabled={loading} style={{ flex: 1 }}>
                    {loading ? 'Memproses...' : 'Pesan Sekarang'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>

        <div className="contact-grid" style={{ marginTop: '50px' }}>
          <div className="card contact-info">
            <h3>Informasi Kontak</h3>
            <p>Butuh bantuan? Hubungi kami melalui kontak di bawah atau kunjungi toko kami.</p>
            <div className="contact-detail">
              <div className="detail-icon">📍</div>
              <span>Makassar, Indonesia</span>
            </div>
            <div className="contact-detail">
              <div className="detail-icon">📞</div>
              <span>+62 822-9647-6213</span>
            </div>
            <div className="contact-detail">
              <div className="detail-icon">✉️</div>
              <span>Adit@bucketinaja.com</span>
            </div>
            <div className="contact-detail">
              <div className="detail-icon">🕐</div>
              <span>Sen - Sab: 08:00 - 20:00</span>
            </div>
          </div>
          <div className="card" style={{ padding: '30px' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--navy)' }}>Metode Pembayaran</h3>
            {paymentMethods.length === 0 ? (
              <p style={{ color: 'var(--grey)' }}>Belum ada metode pembayaran.</p>
            ) : (
              <>
                {['transfer_bank', 'ewallet'].map((jenis) => {
                  const items = paymentMethods.filter((pm) => pm.jenis === jenis);
                  if (items.length === 0) return null;
                  return (
                    <div key={jenis} style={{ marginBottom: '20px' }}>
                      <p style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '10px', fontSize: '15px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {jenis === 'transfer_bank' ? '🏦 Transfer Bank' : '📱 E-Wallet'}
                      </p>
                      {items.map((pm) => (
                        <div key={pm.id} className="contact-detail" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
                            <span className="detail-icon">{jenis === 'transfer_bank' ? '🏦' : '📱'}</span>
                            <div>
                              <strong>{pm.nama}</strong>
                              <p style={{ fontSize: '13px', color: 'var(--grey)', margin: 0 }}>{pm.nomor} a.n. {pm.atas_nama}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
