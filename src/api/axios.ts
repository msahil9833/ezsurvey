// src/api/axios.ts - ENHANCED WITH PUBLIC API
import axios, { AxiosRequestConfig, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'https://ezsurveys-backend-latest.vercel.app/api';
// const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';


// ✅ PUBLIC API - No auth headers, no redirects
export const publicAPI = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// ✅ PUBLIC API: Simple error handling (no auth redirects)
publicAPI.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    // Just return error, no login redirects for public calls
    console.log('🌐 Public API error (no redirect):', error.response?.status);
    return Promise.reject(error);
  }
);

// ✅ PRIVATE API - Existing code (unchanged)
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor - Add auth token automatically
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('authToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    const { response } = error;
    
    // Token expired/invalid - redirect to login
    if (response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;
