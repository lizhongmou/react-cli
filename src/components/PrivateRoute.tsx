import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { RootState } from '@/store';

interface PrivateRouteProps {
  element: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ element }) => {
  const { token } = useSelector((state: RootState) => state.user);
  const location = useLocation();
  const navigate = useNavigate();

  // 监听 token 变化，自动跳转（关键修复）
  React.useEffect(() => {
    if (token && location.pathname === '/login') {
      navigate('/home', { replace: true });
    }
  }, [token, location.pathname, navigate]);

  if (!token) {
    // 未登录：跳转到登录页，记录来源路径
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // 已登录：渲染目标页面
  return <React.Fragment>{element}</React.Fragment>;
};

export default PrivateRoute;
