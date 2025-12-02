/**
 * 环境变量工具类
 */
export const ENV = {
  // 当前环境（development/test/production）
  current: process.env.REACT_APP_ENV || 'development',
  // 接口基础 URL
  apiBaseUrl: process.env.REACT_APP_API_BASE_URL || '/api',
  // 是否调试模式
  isDebug: process.env.REACT_APP_DEBUG === 'true',
  // 是否开发环境
  isDev: process.env.REACT_APP_ENV === 'development',
  // 是否生产环境
  isProd: process.env.REACT_APP_ENV === 'production',
};
