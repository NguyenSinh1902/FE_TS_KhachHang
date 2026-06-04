import axios from 'axios';
import safeAsyncStorage from '../utils/storage';

const axiosClient = axios.create({
  baseURL: 'http://10.0.2.2:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

axiosClient.interceptors.request.use(
  async (config) => {
    const token = await safeAsyncStorage.getItem('customer_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let message = 'Đã có lỗi xảy ra';
    if (error.response?.data) {
      const d = error.response.data;
      message = d.message || d.detail || d.error || (typeof d === 'string' ? d : message);
    } else if (error.code === 'ECONNABORTED') {
      message = 'Kết nối quá thời gian. Vui lòng thử lại.';
    } else {
      message = error.message || message;
    }
    return Promise.reject({ ...error, message });
  }
);

export default axiosClient;
