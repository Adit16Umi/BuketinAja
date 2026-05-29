import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import Gallery from './pages/Gallery';
import Testimonials from './pages/Testimonials';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Tracking from './pages/Tracking';
import AdminDashboard from './admin/AdminDashboard';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';
import AdminPayments from './admin/AdminPayments';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('bucketinaja_user');
    if (saved) {
      setUser(JSON.parse(saved));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('bucketinaja_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('bucketinaja_user');
  };

  return (
    <Router basename="/BuketinAja/frontend/dist">
      <div className="app">
        <Navbar user={user} onLogout={handleLogout} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/produk" element={<Products />} />
            <Route path="/galeri" element={<Gallery />} />
            <Route path="/testimoni" element={<Testimonials />} />
            <Route path="/kontak" element={<Contact user={user} />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/daftar" element={<Register />} />
            <Route path="/profil" element={<Profile user={user} onLogout={handleLogout} />} />
            <Route path="/tracking/:id" element={<Tracking />} />
            <Route path="/admin" element={<AdminDashboard user={user} />} />
            <Route path="/admin/produk" element={<AdminProducts user={user} />} />
            <Route path="/admin/pesanan" element={<AdminOrders user={user} />} />
            <Route path="/admin/pembayaran" element={<AdminPayments user={user} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
