import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Spin, message } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { appSessionStorage } from '@/utils/storage'; // 导入封装的存储工具

// 路由白名单：无需登录即可访问的路径
const WHITE_LIST = ['/login', '/register', '/403', '/404'];

/**
 * 纯函数：校验路径是否在白名单
 */
const isWhiteListRoute = (path: string): boolean => {
  return WHITE_LIST.some((whitePath) => {
    if (whitePath.endsWith('*')) {
      const prefix = whitePath.slice(0, -1);
      return path.startsWith(prefix);
    }
    return path === whitePath;
  });
};

/**
 * 纯函数：核心权限校验逻辑
 */
const handleAuthCheck = (
  isLogin: boolean,
  path: string,
  state: unknown,
  navigate: (to: string, options?: { replace?: boolean; state?: unknown }) => void
) => {
  if (isWhiteListRoute(path)) {
    if (isLogin) {
      const fromPath = (state as { from?: string })?.from || '/home';
      navigate(fromPath, { replace: true });
    }
    return;
  }

  if (!isLogin) {
    navigate('/login', {
      replace: true,
      state: { from: path },
    });
  }
};

/**
 * 权限守卫组件
 */
const PrivateRoute: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // 登录态校验（从封装的存储工具获取 token）
  const token = appSessionStorage.get<string>('token');
  const isLogin = !!token;

  useEffect(() => {
    let isMounted = true;

    // 修复：将 checkTokenExpire 移到 useEffect 内部（仅内部使用）
    const checkTokenExpire = (): boolean => {
      if (!token) return false;
      const timestamp = Number(token.split('-')[2]);
      if (!timestamp) return false;
      const expireTime = 30 * 60 * 1000; // 30分钟
      return Date.now() - timestamp > expireTime;
    };

    const initAuth = () => {
      try {
        // 校验 Token 是否过期
        if (isLogin && checkTokenExpire()) {
          appSessionStorage.remove('token');
          appSessionStorage.remove('userInfo');
          message.error('登录态已过期，请重新登录（模拟）');
          navigate('/login', { replace: true });
          return;
        }

        handleAuthCheck(isLogin, location.pathname, location.state, navigate);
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
  }, [isLogin, location.pathname, location.state, navigate, token]);
  // 依赖数组：仅保留外部变量（token 是 checkTokenExpire 的唯一依赖）

  // 错误状态降级显示
  if (hasError) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          padding: '20px',
          textAlign: 'center',
          backgroundColor: '#fff',
        }}
      >
        <h2 style={{ color: '#ff4d4f', marginBottom: '16px', fontSize: '20px' }}>系统异常</h2>
        <p style={{ marginBottom: '24px', color: '#666' }}>权限校验过程中发生错误，请尝试刷新页面或联系管理员</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '8px 16px',
            backgroundColor: '#1890ff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          刷新页面
        </button>
      </div>
    );
  }

  // 加载中状态
  if (isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          backgroundColor: '#fff',
        }}
      >
        <Spin indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1890ff' }} spin />} tip="权限校验中..." />
      </div>
    );
  }

  // 已登录：渲染子路由
  return <Outlet />;
};

export default PrivateRoute;
