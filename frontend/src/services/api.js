import axios from 'axios';

// Base URL for backend API
const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Order API calls
export const orderAPI = {
  // Get all orders
  getAllOrders: (params = {}) => api.get('/orders', { params }),
  
  // Get single order by ID
  getOrder: (id) => api.get(`/orders/${id}`),
  
  // Create new order
  createOrder: (orderData) => api.post('/orders', orderData),
  
  // Update order
  updateOrder: (id, orderData) => api.put(`/orders/${id}`, orderData),
  
  // Delete order
  deleteOrder: (id) => api.delete(`/orders/${id}`),
  
  // Get order statistics
  getStats: () => api.get('/orders/stats/summary'),
};

export default api;