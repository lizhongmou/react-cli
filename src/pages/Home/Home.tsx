import React from 'react';
import { Table, Spin, Button, Typography } from 'antd';
import type { ColumnType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '@/utils/index';
import type { ListItem } from './type/home';

const { Text } = Typography;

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
    {
      id: '3',
      name: '任务2',
      status: 'normal',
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
      render: (status: string) =>
        status === 'normal' ? <Text type="success">正常</Text> : <Text type="danger">禁用</Text>,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time: string): string => formatDate(time, 'yyyy-MM-dd HH:mm:ss'),
    },
    { title: '操作人', dataIndex: 'operator', key: 'operator' },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <>
          <Button
            type="text"
            onClick={() => navigate(`/detail/${record.id}`)}
            style={{ marginRight: 8 }} // 增加间距（优化样式）
          >
            查看详情
          </Button>
          <Button
            type="text"
            onClick={(): void => navigate(`/edit/${record.id}`)}
            danger // 编辑按钮可加 danger 样式区分（可选）
          >
            编辑
          </Button>
        </>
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
