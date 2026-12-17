import axios from 'axios';

// One shared axios setup, so the API address lives in a single place
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export default api;
