import axios, { AxiosHeaders } from 'axios';

// 创建axios实例
export const axiosInstance = axios.create({
  // baseURL: 'http://localhost:3000/api', // 本地环境
  baseURL: process.env.REACT_APP_API_BASE_URL || '/api', // CRA 环境变量前缀为 REACT_APP_
  timeout: 10000,
  headers: new AxiosHeaders({
    'Content-Type': 'application/json;charset=utf-8',
  }),
});

export { AxiosHeaders };

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token: string | null = sessionStorage.getItem('token');
    if (token && config.headers) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);
