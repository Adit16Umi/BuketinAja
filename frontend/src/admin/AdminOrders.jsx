import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

const formatPrice = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

export default function AdminOrders({ user }) {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    loadOrders();
  }, [user, navigate]);

  const loadOrders = async () => {
    const res = await api.adminGet('get_orders');
    if (res.status === 'success') setOrders(res.data);
  };

  const updateOrderStatus = async (id, status) => {
    await api.admin('update_order_status', { id, status });
    loadOrders();
  };

  const updateShippingStatus = async (id, status) => {
    await api.admin('update_shipping_status', { id, status });
    loadOrders();
  };

  const statusColors = {
    pending: 'pending', diproses: 'diproses', dikirim: 'dikirim', selesai: 'selesai', dibatalkan: 'dibatalkan'
  };

  return (
    <div className="admin-layout">
      <div className="admin-sidebar">
        <Link to="/admin"><span className="sidebar-icon">📊</span> Dashboard</Link>
        <Link to="/admin/produk"><span className="sidebar-icon">📦</span> Produk</Link>
        <Link to="/admin/pesanan" className="active"><span className="sidebar-icon">📋</span> Pesanan</Link>
        <Link to="/admin/pembayaran"><span className="sidebar-icon">💳</span> Pembayaran</Link>
        <Link to="/"><span className="sidebar-icon">🏠</span> Ke Website</Link>
      </div>
      <div className="admin-content">
        <h2>Kelola Pesanan</h2>

        <div className="admin-table">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Produk</th>
                <th>Jumlah</th>
                <th>Total</th>
                <th>Status Pesanan</th>
                <th>Status Pengiriman</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.user_nama}<br /><small style={{ color: 'var(--grey)' }}>{o.user_email}</small></td>
                  <td>{o.produk_nama}</td>
                  <td>{o.jumlah}</td>
                  <td>{formatPrice(o.total_harga)}</td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--grey-light)', fontSize: '13px' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="diproses">Diproses</option>
                      <option value="selesai">Selesai</option>
                      <option value="dibatalkan">Dibatalkan</option>
                    </select>
                  </td>
                  <td>
                    {o.shipping ? (
                      <select
                        value={o.shipping.status}
                        onChange={(e) => updateShippingStatus(o.shipping.id, e.target.value)}
                        style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--grey-light)', fontSize: '13px' }}
                      >
                        <option value="diproses">Diproses</option>
                        <option value="dikirim">Dikirim</option>
                        <option value="selesai">Selesai</option>
                      </select>
                    ) : (
                      <span style={{ color: 'var(--grey)', fontSize: '13px' }}>Belum ada</span>
                    )}
                  </td>
                  <td>
                    {o.shipping && (
                      <span className={`order-status ${statusColors[o.shipping.status] || ''}`}>
                        {o.shipping.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: 'var(--grey)' }}>Belum ada pesanan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
