import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api', // adjust if backend port is different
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
