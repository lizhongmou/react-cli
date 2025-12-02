// src/api/axios.config.ts
import axios, { AxiosHeaders } from 'axios';

// 修复：Craco 基于 CRA，直接使用 process.env（无需 dotenv-webpack）
export const axiosInstance = axios.create({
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
    const token = sessionStorage.getItem('token');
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
