import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function AdminDashboard({ user }) {
  const [stats, setStats] = useState({ products: 0, orders: 0, testimonials: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }

    Promise.all([
      api.adminGet('get_products'),
      api.adminGet('get_orders'),
      api.adminGet('get_testimonials'),
    ]).then(([p, o, t]) => {
      setStats({
        products: p.data?.length || 0,
        orders: o.data?.length || 0,
        testimonials: t.data?.length || 0,
      });
    });
  }, [user, navigate]);

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <h2>Dashboard Admin</h2>
        <div className="admin-stats">
          <div className="card stat-card">
            <div className="stat-number">{stats.products}</div>
            <div className="stat-label">Total Produk</div>
          </div>
          <div className="card stat-card">
            <div className="stat-number">{stats.orders}</div>
            <div className="stat-label">Total Pesanan</div>
          </div>
          <div className="card stat-card">
            <div className="stat-number">{stats.testimonials}</div>
            <div className="stat-label">Total Testimoni</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <Link to="/admin/produk" className="btn btn-gold">Kelola Produk</Link>
          <Link to="/admin/pesanan" className="btn btn-primary">Kelola Pesanan</Link>
        </div>
      </div>
    </div>
  );
}

function AdminSidebar() {
  return (
    <div className="admin-sidebar">
      <Link to="/admin" className="active"><span className="sidebar-icon">📊</span> Dashboard</Link>
      <Link to="/admin/produk"><span className="sidebar-icon">📦</span> Produk</Link>
      <Link to="/admin/pesanan"><span className="sidebar-icon">📋</span> Pesanan</Link>
      <Link to="/admin/pembayaran"><span className="sidebar-icon">💳</span> Pembayaran</Link>
      <Link to="/"><span className="sidebar-icon">🏠</span> Ke Website</Link>
    </div>
  );
}
