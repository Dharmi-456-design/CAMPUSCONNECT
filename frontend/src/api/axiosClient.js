import axios from 'axios';
import { Platform } from 'react-native';
import { getStorageItem } from '../utils/secureStorage';

const PROD_API_URL = 'https://campusconnect-api-6fb4.onrender.com/api';

const isLocalUrl = (url) =>
  !url ||
  url.includes('localhost') ||
  url.includes('127.0.0.1') ||
  url.includes('10.') ||
  url.includes('192.168.');

const getBaseUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return !isLocalUrl(envUrl) ? envUrl : PROD_API_URL;
  }

  if (envUrl && !envUrl.includes('localhost')) {
    return envUrl;
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const host = window.location?.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }
  }

  return envUrl || 'http://localhost:5000/api';
};

const axiosClient = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

axiosClient.interceptors.request.use(
  async (config) => {
    const token = await getStorageItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return Promise.reject(new Error('Request timed out. Server is waking up, please try again.'));
    }
    if (!error.response) {
      return Promise.reject(new Error('Network error. Please check your internet connection.'));
    }
    const customMessage = error.response?.data?.message || error.message;
    return Promise.reject(new Error(customMessage));
  }
);

export default axiosClient;
