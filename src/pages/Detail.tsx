// src/pages/Detail.tsx
import React from 'react';
import { useParams } from 'react-router-dom';
import { Card, Spin } from 'antd';

const Detail: React.FC = () => {
  const { id } = useParams<{ id: string }>(); // 获取路由参数
  const loading = false;

  return (
    <Spin spinning={loading}>
      <Card title={`详情页 - ID: ${id}`} style={{ margin: 20 }}>
        {/* 后续补充详情内容 */}
      </Card>
    </Spin>
  );
};

export default Detail;
