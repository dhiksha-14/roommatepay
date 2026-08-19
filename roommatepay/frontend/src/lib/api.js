import axios from 'axios';
import { supabase } from './supabaseClient';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
});

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data?.data ?? res.data,
  (err) => {
    const data = err.response?.data;
    const message =
      (data && typeof data === 'object' && data.message) ||
      (data && typeof data === 'object' && data.error) ||
      (typeof data === 'string' && data) ||
      err.message ||
      'Something went wrong';
    console.error('API Error:', JSON.stringify(data) || err.message);
    return Promise.reject(new Error(message));
  }
);

export default api;
