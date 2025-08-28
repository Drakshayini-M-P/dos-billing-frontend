import axios from 'axios';

const axiosClient = axios.create({
  // CORRECT: Point to the backend server's address and port
  baseURL: 'http://localhost:8080/api', 
  withCredentials: true,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token && config.headers) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;