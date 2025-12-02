import { setupInterceptors } from './interceptors';
import { request } from './request';

// 初始化拦截器（仅执行一次）
setupInterceptors();

// 对外暴露请求方法
export { request };
