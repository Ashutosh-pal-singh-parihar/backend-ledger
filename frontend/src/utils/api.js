import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL 
    ? (import.meta.env.VITE_API_URL.endsWith('/api') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`)
    : (import.meta.env.PROD ? '/api' : 'http://localhost:3000/api'),
  withCredentials: true, // important for sending/receiving cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor for centralized error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // You could handle 401 Unauthorized globally here
    return Promise.reject(error);
  }
);

export default api;
