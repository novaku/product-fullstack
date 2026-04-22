import axios from 'axios'

const client = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => {
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      response.data = response.data.data
    }
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default client

// Auth
export const authApi = {
  register: (data) => client.post('/auth/register', data),
  login: (data) => client.post('/auth/login', data),
}

// Products
export const productApi = {
  getAll: (params) => client.get('/products', { params }),
  getById: (id) => client.get(`/products/${id}`),
  getCategories: () => client.get('/categories'),
}

// Cart
export const cartApi = {
  get: () => client.get('/cart'),
  addItem: (data) => client.post('/cart/items', data),
  updateItem: (itemId, data) => client.put(`/cart/items/${itemId}`, data),
  deleteItem: (itemId) => client.delete(`/cart/items/${itemId}`),
  clear: () => client.delete('/cart'),
}

// Orders
export const orderApi = {
  create: (data) => client.post('/orders', data),
  getAll: () => client.get('/orders'),
  getById: (id) => client.get(`/orders/${id}`),
}

// User
export const userApi = {
  getProfile: () => client.get('/user/profile'),
  updateProfile: (data) => client.put('/user/profile', data),
}
