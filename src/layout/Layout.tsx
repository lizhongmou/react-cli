import React from 'react';
import { Layout } from 'antd';
// import Header from './Header';

const { Content, Footer } = Layout;

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* <Header /> */}
      <Content style={{ padding: '0 50px', marginTop: 64 }}>
        <div style={{ background: '#fff', padding: 24, minHeight: 280 }}>{children}</div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>©2025 自定义 React 脚手架</Footer>
    </Layout>
  );
};

export default MainLayout;
