import { message } from 'antd';
import type { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { axiosInstance } from './axios.config';
import { ENV } from '@/utils/env';
import { NavigateFunction, useNavigate } from 'react-router-dom';

// 响应拦截器增强
axiosInstance.interceptors.response.use(
  (response) => {
    const res = response.data;
    const nav: NavigateFunction = useNavigate();
    // 业务错误（后端自定义错误码）
    if (res.code !== 200) {
      // 特殊错误码处理
      if (res.code === 401) {
        sessionStorage.removeItem('token'); // 未授权：清除 Token 并跳转登录页
        nav('/login');
      } else if (res.code === 403) {
        message.error('无权限访问');
      } else {
        message.error(res.message || '操作失败');
      }
      return Promise.reject(res);
    }
    return res;
  },
  (error: AxiosError) => {
    // 网络错误
    const status = error.response?.status;
    switch (status) {
      case 404:
        message.error('接口不存在');
        break;
      case 500:
      case 502:
      case 503:
      case 504:
        message.error('服务器繁忙，请稍后重试');
        break;
      default:
        message.error('网络异常，请检查网络连接');
    }
    // 上报错误到监控平台
    return Promise.reject(error);
  }
);

export const setupRequestInterceptor = () => {
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // 关键：使用类型断言处理 headers 可能为 undefined 的情况
      const headers = config.headers as NonNullable<typeof config.headers>;

      // 从 localStorage 获取 Token（按需求可改为 sessionStorage）
      const token = localStorage.getItem('token');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error: AxiosError) => {
      message.error('请求参数格式错误，请检查');
      return Promise.reject(error);
    }
  );
};

/**
 * 响应拦截器：统一错误处理
 */
export const setupResponseInterceptor = () => {
  axiosInstance.interceptors.response.use(
    (response: AxiosResponse) => {
      const res = response.data;
      // 业务错误：按后端约定 code 处理
      if (res.code !== 200) {
        message.error(res.message || '操作失败，请重试');
        return Promise.reject(res);
      }
      return res;
    },
    (error: AxiosError) => {
      const status: number | undefined = error.response?.status;
      const errorMsg: string = error.message || '网络异常';

      // 分类处理 HTTP 错误状态码
      switch (status) {
        case 401:
          message.error('登录已失效，请重新登录');
          // 避免死循环：当前不是登录页才跳转
          if (window.location.pathname !== '/login') {
            localStorage.clear();
            window.location.href = '/login';
          }
          break;
        case 403:
          message.error('无权限访问该资源');
          break;
        case 404:
          message.error('请求的接口不存在');
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          message.error('服务器繁忙，请稍后重试');
          break;
        default:
          message.error(errorMsg);
      }
      // 修复：开发环境打印错误，生产环境不打印
      if (ENV.isDebug) {
        // console.error('接口请求错误：', error);
      }

      return Promise.reject(error);
    }
  );
};

// 初始化所有拦截器
export const setupInterceptors = () => {
  setupRequestInterceptor();
  setupResponseInterceptor();
};
