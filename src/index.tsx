import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './store';
import App from './App';
import 'antd/dist/reset.css';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import { initSentry } from '@/utils/sentry';

initSentry();
// 关键：过滤 React Router 未来版本警告（仅保留其他重要警告）
const originalWarn = console.warn;
console.warn = (...args) => {
  const warningMessage = args[0] as string;
  // 忽略 React Router 的 Future Flag 警告
  if (warningMessage.includes('React Router Future Flag Warning')) {
    return;
  }
  // 其他警告正常显示
  originalWarn.apply(console, args);
};

// 安全处理根元素
let rootElement = document.getElementById('root');
if (!rootElement) {
  console.warn('根元素 #root 不存在，已自动创建');
  rootElement = document.createElement('div');
  rootElement.id = 'root';
  document.body.appendChild(rootElement);
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </Provider>
  </React.StrictMode>
);
