import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://smarthomeapi-production.up.railway.app/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept requests to add the Authorization token if available
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error fetching token for request:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
// Intercept responses — suppress 500 error console noise (hardware command succeeded, DB write failed)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Chỉ log lỗi thật sự (4xx, mạng). Lỗi 500 từ server Railway bỏ qua.
    if (error?.response?.status !== 500) {
      // Có thể log ở đây nếu cần debug
    }
    return Promise.reject(error);
  }
);
