import React from 'react';
import { Table, Spin, Button, Typography } from 'antd';
import type { ColumnType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '@/utils/index';

const { Text } = Typography;

// 表格数据类型
interface ListItem {
  id: string;
  name: string;
  status: 'normal' | 'disabled';
  createTime: string;
  operator: string;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const loading = false;

  // 模拟表格数据
  const list: ListItem[] = [
    {
      id: '1',
      name: '任务1',
      status: 'normal',
      createTime: new Date().toISOString(),
      operator: '管理员',
    },
    {
      id: '2',
      name: '任务2',
      status: 'disabled',
      createTime: new Date().toISOString(),
      operator: '普通用户',
    },
  ];

  // 表格列配置
  const columns: ColumnType<ListItem>[] = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80, align: 'center' },
    { title: '任务名称', dataIndex: 'name', key: 'name' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (status === 'normal' ? <Text type="success">正常</Text> : <Text type="danger">禁用</Text>),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time) => formatDate(time, 'yyyy-MM-dd HH:mm:ss'),
    },
    { title: '操作人', dataIndex: 'operator', key: 'operator' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="text" onClick={() => navigate(`/detail/${record.id}`)}>
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <Spin spinning={loading} style={{ padding: 20 }}>
      <Table columns={columns} dataSource={list} rowKey="id" pagination={{ pageSize: 10 }} bordered />
    </Spin>
  );
};

export default Home;
