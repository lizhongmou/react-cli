import React from 'react';
import { Spin, Space } from 'antd';

const GlobalLoading: React.FC = () => {
  return (
    <Space style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <Spin size="large" tip="加载中..." />
    </Space>
  );
};

export default GlobalLoading;
