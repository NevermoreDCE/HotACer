import axios from 'axios';

const baseURL =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[
    'NEXT_PUBLIC_API_BASE_URL'
  ] ?? 'http://localhost:7071/api';

export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window === 'undefined') {
    return config;
  }

  const token = window.localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      window.localStorage.removeItem('auth_token');
    }
    return Promise.reject(error);
  }
);