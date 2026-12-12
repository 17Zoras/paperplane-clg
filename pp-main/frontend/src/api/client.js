import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

export function messageFromError(error) {
  if (error?.response?.data?.error) return error.response.data.error;
  if (error?.code === 'ECONNABORTED') return 'The request took too long. Please retry.';
  if (!error?.response) return 'The backend is not responding. Start the API server and try again.';
  return 'Something went wrong. Please try again.';
}
