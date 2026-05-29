import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active-link' : '';

  const links = [
    { to: '/', label: 'Beranda' },
    { to: '/produk', label: 'Produk' },
    { to: '/galeri', label: 'Galeri' },
    { to: '/testimoni', label: 'Testimoni' },
    { to: '/kontak', label: 'Kontak' },
  ];

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">B</div>
          Bucket<span>inAja</span>
        </Link>

        <button className="hamburger" onClick={() => setOpen(!open)}>
          <span></span><span></span><span></span>
        </button>

        <ul className={`navbar-links ${open ? 'open' : ''}`}>
          {links.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className={isActive(link.to)} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            {user ? (
              <div className="nav-user">
                <div className="user-avatar">{user.nama.charAt(0)}</div>
                <Link to="/profil" className={isActive('/profil')}>{user.nama}</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className={isActive('/admin')}>Admin</Link>
                )}
                <button onClick={onLogout}>Keluar</button>
              </div>
            ) : (
              <div className="nav-user" style={{ gap: '5px' }}>
                <Link to="/login" className={isActive('/login')}>Masuk</Link>
                <Link to="/daftar" className="btn btn-gold btn-sm">Daftar</Link>
              </div>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
}
