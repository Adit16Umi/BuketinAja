const API_BASE = 'http://localhost/BuketinAja/backend';

export const api = {
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    };
    const res = await fetch(url, config);
    return res.json();
  },

  // Auth
  login(email, password) {
    return this.request('/api/auth.php?action=login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  register(nama, email, password) {
    return this.request('/api/auth.php?action=register', {
      method: 'POST',
      body: JSON.stringify({ nama, email, password }),
    });
  },

  // Products
  getProducts() {
    return this.request('/api/products.php');
  },
  getProduct(id) {
    return this.request(`/api/products.php?id=${id}`);
  },

  // Orders
  createOrder(data) {
    return this.request('/api/orders.php', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  getOrders(userId) {
    return this.request(`/api/orders.php?user_id=${userId}`);
  },
  getAllOrders() {
    return this.request('/api/orders.php');
  },

  // Shipping
  createShipping(data) {
    return this.request('/api/shipping.php', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  getShipping(orderId) {
    return this.request(`/api/shipping.php?order_id=${orderId}`);
  },

  // Testimonials
  getTestimonials() {
    return this.request('/api/testimonials.php');
  },
  createTestimonial(data) {
    return this.request('/api/testimonials.php', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Gallery
  getGallery() {
    return this.request('/api/gallery.php');
  },

  // Payment Methods
  getPaymentMethods() {
    return this.request('/api/payment_methods.php');
  },

  // Admin
  admin(action, data = {}) {
    return this.request(`/admin/index.php?action=${action}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  adminGet(action) {
    return this.request(`/admin/index.php?action=${action}`);
  },
};
