import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    setLoading(true);
    const res = await api.login(form.email, form.password);
    setLoading(false);

    if (res.status === 'success') {
      onLogin(res.data);
      navigate('/');
    } else {
      setError(res.message || 'Login gagal.');
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h2>Masuk</h2>
        <p className="auth-subtitle">Selamat datang kembali! Masuk ke akun Anda.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="contoh@email.com" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 karakter" required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
        <p className="auth-link">
          Belum punya akun? <Link to="/daftar">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}
