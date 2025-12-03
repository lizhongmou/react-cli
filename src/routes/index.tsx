import React from 'react';
import { Routes, Route, Navigate, BrowserRouter as Router } from 'react-router-dom';
import PrivateRoute from '@/components/PrivateRoute';
import Login from '@/pages/Login/Login';
import Home from '@/pages/Home/Home';
import User from '@/pages/User';
import NotFound404 from '@/pages/NotFound/NotFound404';
import Edit from '@/pages/Edit/Edit';
import Detail from '@/pages/Detail/Detail';
import HeaderLayout from '@/layout/Header';
import RegisterForm from '@/pages/RegisterForm'; // 导入注册页
import Forbidden403 from '@/pages/NotFound/Forbidden403';

const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route element={<PrivateRoute />}>
          <Route element={<HeaderLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/edit/:id" element={<Edit />} /> {/* 动态路由 */}
            <Route path="/detail/:id" element={<Detail />} /> {/* 动态路由 */}
            <Route path="/user" element={<User />} /> {/* 普通路由 */}
          </Route>
        </Route>
        <Route path="*" element={<NotFound404 />} />
        // 新增 403 路由（公开路由，无需守卫）
        <Route path="/403" element={<Forbidden403 />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
