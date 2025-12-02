import React from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from './store';
import { login } from './store/slices/user';
import AppRoutes from './routes';
import GlobalLoading from '@/components/common/GlobalLoading';

const App: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  // 示例：手动触发登录（修复：补充 remember 参数）
  const handleLogin = () => {
    dispatch(
      login({
        username: 'test',
        password: '123456',
        remember: false, // 补充必填的 remember 参数
      })
    );
  };

  return (
    <div className="App">
      {/* 测试按钮（可选，可删除） */}
      <button onClick={handleLogin}>测试登录</button>
      <AppRoutes />
      <GlobalLoading />
    </div>
  );
};

export default App;
