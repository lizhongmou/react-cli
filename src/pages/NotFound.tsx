import React from 'react';
import { Result, Button, Layout, Typography } from 'antd';
import { Link } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import '@/styles/global.css';

const { Content } = Layout;
const { Title } = Typography;

const NotFound: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      <Content
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <Result
          status="404"
          title={
            <Title level={1} style={{ fontSize: 64, fontWeight: 'bold' }}>
              404
            </Title>
          }
          subTitle={
            <Title level={3} style={{ margin: '20px 0' }}>
              抱歉，你访问的页面不存在
            </Title>
          }
          extra={
            <Button type="primary" size="large" icon={<ArrowLeftOutlined />}>
              <Link to="/">返回首页</Link>
            </Button>
          }
          style={{ maxWidth: 600, width: '100%' }}
        >
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Typography.Text style={{ color: '#666' }}>可能的原因：链接错误、页面已删除或权限不足</Typography.Text>
          </div>
        </Result>
      </Content>
    </Layout>
  );
};

export default NotFound;
