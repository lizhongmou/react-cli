import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Spin, message } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { appSessionStorage } from '@/utils';

// --------------------------
// 自定义 Hook：封装权限校验逻辑
// --------------------------
const WHITE_LIST = ['/login', '/register', '/forgot-password', '/help'];

const useAuthCheck = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const token = appSessionStorage.get<string>('token');
  const isLogin = !!token;

  useEffect(() => {
    let isMounted = true;

    const initAuth = () => {
      try {
        // 权限校验逻辑（内部封装）
        const isWhiteList = WHITE_LIST.some((whitePath) => {
          if (whitePath.endsWith('*')) {
            const prefix = whitePath.slice(0, -1);
            return location.pathname.startsWith(prefix);
          }
          return location.pathname === whitePath;
        });

        if (isWhiteList) {
          if (isLogin) {
            const fromPath = location.state?.from || '/home';
            navigate(fromPath, { replace: true });
          }
          return;
        }

        if (!isLogin) {
          navigate('/login', {
            replace: true,
            state: { from: location.pathname },
          });
        }
      } catch (error) {
        console.error('权限校验失败：', error);
        setHasError(true);
        message.error('系统异常，请刷新页面重试');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    const timer = setTimeout(initAuth, 100);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isLogin, location, navigate]);

  // 返回状态给组件
  return { isLoading, hasError };
};

// --------------------------
// 组件：仅负责渲染，无业务逻辑
// --------------------------
const PrivateRoute: React.FC = () => {
  // 调用自定义 Hook，获取状态
  const { isLoading, hasError } = useAuthCheck();

  if (hasError) {
    return (
      <div
        style={
          {
            /* 降级页面样式 */
          }
        }
      >
        <h2>系统异常</h2>
        <button onClick={() => window.location.reload()}>刷新页面</button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        style={
          {
            /* 加载动画样式 */
          }
        }
      >
        <Spin indicator={<LoadingOutlined spin />} tip="权限校验中..." />
      </div>
    );
  }

  return <Outlet />;
};

export default PrivateRoute;
