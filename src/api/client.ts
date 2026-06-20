import axios from 'axios';

// 公司服务器地址 - 通过环境变量配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 附加认证token（如果公司服务器需要）
apiClient.interceptors.request.use((config) => {
  const session = sessionStorage.getItem('luanshya_auth_user');
  if (session) {
    const user = JSON.parse(session);
    config.headers['X-Employee-Id'] = user.emp_id;
  }
  return config;
});

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]', error.config?.url, error.response?.status, error.message);
    return Promise.reject(error);
  }
);

export const isApiConfigured = () => {
  return !!import.meta.env.VITE_API_BASE_URL;
};
