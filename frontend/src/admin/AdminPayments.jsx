import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function AdminPayments({ user }) {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ jenis: 'transfer_bank', nama_bank: '', nama: '', nomor: '', atas_nama: '', icon: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    loadItems();
  }, [user, navigate]);

  const loadItems = async () => {
    const res = await api.adminGet('get_payment_methods');
    if (res.status === 'success') setItems(res.data);
  };

  const resetForm = () => {
    setForm({ jenis: 'transfer_bank', nama_bank: '', nama: '', nomor: '', atas_nama: '', icon: '' });
    setEditing(null);
    setShowForm(false);
    setMessage('');
  };

  const handleEdit = (item) => {
    setForm({ jenis: item.jenis, nama_bank: item.nama_bank || '', nama: item.nama, nomor: item.nomor, atas_nama: item.atas_nama, icon: item.icon || '' });
    setEditing(item.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!form.nama || !form.nomor || !form.atas_nama) { setMessage('Nama, nomor, dan atas nama wajib diisi.'); return; }
    const action = editing ? 'edit_payment_method' : 'add_payment_method';
    const data = editing ? { ...form, id: editing } : form;
    const res = await api.admin(action, data);
    if (res.status === 'success') {
      resetForm();
      loadItems();
    } else {
      setMessage(res.message || 'Gagal menyimpan.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus metode pembayaran ini?')) return;
    const res = await api.admin('delete_payment_method', { id });
    if (res.status === 'success') loadItems();
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <h2 style={{ margin: 0 }}>Metode Pembayaran</h2>
          <button className="btn btn-gold" onClick={() => { resetForm(); setShowForm(!showForm); }}>
            {showForm ? 'Tutup' : '+ Tambah'}
          </button>
        </div>

        {message && <div className={`alert ${message.includes('Gagal') ? 'alert-error' : 'alert-success'}`}>{message}</div>}

        {showForm && (
          <div className="card admin-form" style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--navy)' }}>{editing ? 'Edit' : 'Tambah Metode Pembayaran'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Jenis</label>
                <select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })}>
                  <option value="transfer_bank">Transfer Bank</option>
                  <option value="ewallet">E-Wallet</option>
                </select>
              </div>
              {form.jenis === 'transfer_bank' && (
                <div className="form-group">
                  <label>Nama Bank</label>
                  <input type="text" value={form.nama_bank} onChange={(e) => setForm({ ...form, nama_bank: e.target.value })} placeholder="contoh: BCA" />
                </div>
              )}
              <div className="form-group">
                <label>Nama (Tampilan)</label>
                <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder={form.jenis === 'transfer_bank' ? 'Bank BCA' : 'DANA'} required />
              </div>
              <div className="form-group">
                <label>Nomor</label>
                <input type="text" value={form.nomor} onChange={(e) => setForm({ ...form, nomor: e.target.value })} placeholder="Nomor rekening / no HP" required />
              </div>
              <div className="form-group">
                <label>Atas Nama</label>
                <input type="text" value={form.atas_nama} onChange={(e) => setForm({ ...form, atas_nama: e.target.value })} placeholder="BuketinAja" required />
              </div>
              <div className="form-group">
                <label>Icon (nama file, opsional)</label>
                <input type="text" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="contoh: bca.png" />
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
                <th>Jenis</th>
                <th>Nama</th>
                <th>Nomor</th>
                <th>Atas Nama</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td><span className="product-category">{item.jenis === 'transfer_bank' ? '🏦 ' + (item.nama_bank || 'Bank') : '📱 ' + item.nama}</span></td>
                  <td><strong>{item.nama}</strong></td>
                  <td>{item.nomor}</td>
                  <td>{item.atas_nama}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => handleEdit(item)} style={{ marginRight: '8px' }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--grey)' }}>Belum ada metode pembayaran.</td></tr>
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
      <Link to="/admin/produk"><span className="sidebar-icon">📦</span> Produk</Link>
      <Link to="/admin/pesanan"><span className="sidebar-icon">📋</span> Pesanan</Link>
      <Link to="/admin/pembayaran" className="active"><span className="sidebar-icon">💳</span> Pembayaran</Link>
      <Link to="/"><span className="sidebar-icon">🏠</span> Ke Website</Link>
    </div>
  );
}
