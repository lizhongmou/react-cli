// src/utils/sentry.ts
import * as Sentry from '@sentry/react';

// 定义 initSentry 函数（确保导出）
export const initSentry = () => {
  if (process.env.NODE_ENV === 'production') {
    Sentry.init({
      dsn: '你的 Sentry DSN', // 没有则改为空字符串 ''
      tracesSampleRate: 1.0,
      // 移除 BrowserTracing 集成，避免类型错误
      integrations: [],
    });
  }
};

// 导出默认（兼容原有导入）
export default Sentry;
