import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

const formatPrice = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

export default function AdminProducts({ user }) {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nama: '', harga: '', deskripsi: '', kategori: 'lainnya', gambar: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    loadProducts();
  }, [user, navigate]);

  const loadProducts = async () => {
    const res = await api.adminGet('get_products');
    if (res.status === 'success') setProducts(res.data);
  };

  const resetForm = () => {
    setForm({ nama: '', harga: '', deskripsi: '', kategori: 'lainnya', gambar: '' });
    setEditing(null);
    setShowForm(false);
    setMessage('');
  };

  const handleEdit = (p) => {
    setForm({ nama: p.nama, harga: p.harga, deskripsi: p.deskripsi || '', kategori: p.kategori, gambar: p.gambar || '' });
    setEditing(p.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!form.nama || !form.harga) { setMessage('Nama dan harga wajib diisi.'); return; }

    const action = editing ? 'edit_product' : 'add_product';
    const data = editing ? { ...form, id: editing } : form;
    const res = await api.admin(action, data);
    if (res.status === 'success') {
      resetForm();
      loadProducts();
    } else {
      setMessage(res.message || 'Gagal menyimpan produk.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus produk ini?')) return;
    const res = await api.admin('delete_product', { id });
    if (res.status === 'success') loadProducts();
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <h2 style={{ margin: 0 }}>Kelola Produk</h2>
          <button className="btn btn-gold" onClick={() => { resetForm(); setShowForm(!showForm); }}>
            {showForm ? 'Tutup' : '+ Tambah Produk'}
          </button>
        </div>

        {message && <div className={`alert ${message.includes('Gagal') ? 'alert-error' : 'alert-success'}`}>{message}</div>}

        {showForm && (
          <div className="card admin-form" style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--navy)' }}>{editing ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nama Produk</label>
                <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Harga (Rp)</label>
                <input type="number" value={form.harga} onChange={(e) => setForm({ ...form, harga: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Kategori</label>
                <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
                  <option value="bunga">Bunga</option>
                  <option value="coklat">Coklat</option>
                  <option value="snack">Snack</option>
                  <option value="wisuda">Wisuda</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Nama File Gambar</label>
                <input type="text" value={form.gambar} onChange={(e) => setForm({ ...form, gambar: e.target.value })} placeholder="contoh: produk.jpg" />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Simpan'}</button>
                <button type="button" className="btn btn-outline" onClick={resetForm}>Batal</button>
              </div>
            </form>
          </div>
        )}

        <div className="admin-table">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td><strong>{p.nama}</strong></td>
                  <td><span className="product-category">{p.kategori}</span></td>
                  <td>{formatPrice(p.harga)}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => handleEdit(p)} style={{ marginRight: '8px' }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--grey)' }}>Belum ada produk.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminSidebar() {
  return (
    <div className="admin-sidebar">
      <Link to="/admin"><span className="sidebar-icon">📊</span> Dashboard</Link>
      <Link to="/admin/produk" className="active"><span className="sidebar-icon">📦</span> Produk</Link>
      <Link to="/admin/pesanan"><span className="sidebar-icon">📋</span> Pesanan</Link>
      <Link to="/admin/pembayaran"><span className="sidebar-icon">💳</span> Pembayaran</Link>
      <Link to="/"><span className="sidebar-icon">🏠</span> Ke Website</Link>
    </div>
  );
}
