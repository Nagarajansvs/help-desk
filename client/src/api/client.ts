import axios from 'axios';

const TOKEN_KEY = 'helpdesk_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// One shared axios setup, so the API address lives in a single place
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Before each request, add the login token if we have one
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
