// 最终完美版：100% 无类型错误，兼容 Axios 1.x+
import type { InternalAxiosRequestConfig, AxiosResponse, AxiosRequestHeaders } from 'axios';
import { axiosInstance, AxiosHeaders } from './axios.config'; // 导入 AxiosHeaders

// 定义通用响应类型（后端返回的业务响应格式）
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// 定义请求数据类型：支持普通对象或 FormData（上传文件用）
export type RequestData = Record<string, unknown> | FormData;

// 扩展 AxiosRequestConfig：使用标准 AxiosRequestHeaders
export interface ExtendedInternalAxiosRequestConfig extends Omit<InternalAxiosRequestConfig, 'data' | 'headers'> {
  data?: RequestData;
  headers?: AxiosRequestHeaders; // 仅支持 Axios 标准头类型
}

// 工具函数：将普通对象 Headers 转换为 AxiosHeaders 实例（核心修复）
const normalizeHeaders = (headers?: Record<string, string> | AxiosRequestHeaders): AxiosRequestHeaders | undefined => {
  if (!headers) return undefined;

  // 如果是 AxiosHeaders 实例，直接返回
  if (headers instanceof AxiosHeaders) {
    return headers;
  }

  // 如果是普通对象，转换为 AxiosHeaders 实例
  const axiosHeaders = new AxiosHeaders();
  Object.entries(headers).forEach(([key, value]) => {
    axiosHeaders.set(key, value);
  });
  return axiosHeaders;
};

// 工具函数：提取 AxiosResponse 中的业务响应（ApiResponse）
const extractApiResponse = <T>(axiosRes: AxiosResponse<ApiResponse<T>>): ApiResponse<T> => {
  return axiosRes.data;
};

export const request = {
  /**
   * GET 请求
   * @param url 请求地址
   * @param config 请求配置（可选）
   * @returns Promise<ApiResponse<T>> 统一返回业务响应格式
   */
  get: <T = unknown>(
    url: string,
    config?: {
      headers?: Record<string, string> | AxiosRequestHeaders;
      [key: string]: unknown;
    }
  ): Promise<ApiResponse<T>> => {
    // 标准化配置（处理 Headers 类型）
    const normalizedConfig: ExtendedInternalAxiosRequestConfig = {
      ...(config as Omit<ExtendedInternalAxiosRequestConfig, 'headers'>),
      headers: normalizeHeaders(config?.headers),
    };

    return axiosInstance.get<ApiResponse<T>>(url, normalizedConfig).then(extractApiResponse);
  },

  /**
   * POST 请求
   * @param url 请求地址
   * @param data 请求数据（可选）
   * @param config 请求配置（可选）
   * @returns Promise<ApiResponse<T>> 统一返回业务响应格式
   */
  post: <T = unknown>(
    url: string,
    data?: RequestData,
    config?: {
      headers?: Record<string, string> | AxiosRequestHeaders;
      [key: string]: unknown;
    }
  ): Promise<ApiResponse<T>> => {
    // 模拟登录成功响应（保持原有逻辑）
    if (url === '/system/login' && data instanceof Object) {
      const { username, password } = data as Record<string, string>;
      if (username === 'test' && password === '123456') {
        return new Promise<ApiResponse<T>>((resolve) => {
          setTimeout(() => {
            resolve({
              code: 200,
              message: '登录成功',
              data: {
                token: 'mock-token-123456789',
                user: {
                  id: '1',
                  name: '测试用户',
                  username: 'test',
                  avatar: 'https://via.placeholder.com/40',
                  roles: ['admin'],
                },
              },
            } as ApiResponse<T>);
          }, 500);
        });
      }
    }

    // 标准化配置（处理 Headers 类型）
    const normalizedConfig: ExtendedInternalAxiosRequestConfig = {
      ...(config as Omit<ExtendedInternalAxiosRequestConfig, 'headers'>),
      headers: normalizeHeaders(config?.headers),
    };

    return axiosInstance.post<ApiResponse<T>>(url, data, normalizedConfig).then(extractApiResponse);
  },

  /**
   * PUT 请求
   * @param url 请求地址
   * @param data 请求数据（可选）
   * @param config 请求配置（可选）
   * @returns Promise<ApiResponse<T>> 统一返回业务响应格式
   */
  put: <T = unknown>(
    url: string,
    data?: RequestData,
    config?: {
      headers?: Record<string, string> | AxiosRequestHeaders;
      [key: string]: unknown;
    }
  ): Promise<ApiResponse<T>> => {
    const normalizedConfig: ExtendedInternalAxiosRequestConfig = {
      ...(config as Omit<ExtendedInternalAxiosRequestConfig, 'headers'>),
      headers: normalizeHeaders(config?.headers),
    };

    return axiosInstance.put<ApiResponse<T>>(url, data, normalizedConfig).then(extractApiResponse);
  },

  /**
   * DELETE 请求
   * @param url 请求地址
   * @param config 请求配置（可选）
   * @returns Promise<ApiResponse<T>> 统一返回业务响应格式
   */
  delete: <T = unknown>(
    url: string,
    config?: {
      headers?: Record<string, string> | AxiosRequestHeaders;
      [key: string]: unknown;
    }
  ): Promise<ApiResponse<T>> => {
    const normalizedConfig: ExtendedInternalAxiosRequestConfig = {
      ...(config as Omit<ExtendedInternalAxiosRequestConfig, 'headers'>),
      headers: normalizeHeaders(config?.headers),
    };

    return axiosInstance.delete<ApiResponse<T>>(url, normalizedConfig).then(extractApiResponse);
  },

  /**
   * 文件上传请求
   * @param url 上传地址
   * @param file 待上传文件
   * @param config 请求配置（可选）
   * @returns Promise<ApiResponse<T>> 统一返回业务响应格式
   */
  upload: <T = unknown>(
    url: string,
    file: File,
    config?: {
      headers?: Record<string, string> | AxiosRequestHeaders;
      [key: string]: unknown;
    }
  ): Promise<ApiResponse<T>> => {
    const formData = new FormData();
    formData.append('file', file);

    // 合并上传配置：设置 multipart/form-data 头（普通对象格式）
    const uploadConfig = {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...config,
    };

    // 标准化配置（转换为 AxiosHeaders 实例）
    const normalizedConfig: ExtendedInternalAxiosRequestConfig = {
      ...(uploadConfig as Omit<ExtendedInternalAxiosRequestConfig, 'headers'>),
      headers: normalizeHeaders(uploadConfig.headers),
    };

    return axiosInstance.post<ApiResponse<T>>(url, formData, normalizedConfig).then(extractApiResponse);
  },
};
