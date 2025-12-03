import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { RootState } from '@/store';

// 修复1：删除多余的空对象解构 ({})
const PrivateRoute: React.FC = () => {
  const { token } = useSelector((state: RootState) => state.user);
  const location = useLocation();
  const navigate = useNavigate();

  // 监听 token 变化，自动跳转（已登录时访问登录页跳首页）
  React.useEffect(() => {
    if (token && location.pathname === '/login') {
      navigate('/home', { replace: true });
    }
  }, [token, location.pathname, navigate]);

  if (!token) {
    // 未登录：跳转到登录页，记录来源路径（方便登录后回跳）
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // 修复2：渲染 Outlet，让子路由页面能正常显示（核心）
  return <Outlet />;
};

export default PrivateRoute;
