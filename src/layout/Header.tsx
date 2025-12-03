import React from 'react';
import { Button, Layout, message } from 'antd';
import { Outlet, useNavigate } from 'react-router-dom';
import { HeaderWrapper } from './Header.style';
import { storage } from '@/utils';

const { Header } = Layout;

const HeaderLayout: React.FC = () => {
  const nav = useNavigate();
  const quiet: () => void = (): void => {
    storage.remove('token', 'session');
    message.success('注销成功');
    nav('/login');
  };

  return (
    <HeaderWrapper>
      <Layout style={{ width: '100vw' }}>
        <Header className="header">
          <div>123</div>
          <div>
            <Button onClick={quiet}>注销</Button>
            <Button>切换主题</Button>
          </div>
        </Header>
        <Outlet />
      </Layout>
    </HeaderWrapper>
  );
};

export default HeaderLayout;
