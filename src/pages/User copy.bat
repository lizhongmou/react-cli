import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Table, Spin, Form, Input, Button, Space, Modal, Typography, message } from 'antd';
import type { ColumnType, TableProps } from 'antd/es/table';
import { EditOutlined, DeleteOutlined, PlusOutlined, LogoutOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { formatDate, isPhoneValid } from '@/utils/index';
import { PermissionEnum } from '@/types/permission';
import { usePermission } from '@/hooks/Permission/usePermission';

import { logout, fetchUsers, deleteUser, updateUser, addUser } from '@/store/slices/user';
import UserItem from '@/store/slices/user';
import { RootState, AppDispatch } from '@/store';

const { Title, Text } = Typography;

// 表单值类型定义需放在组件外部或内部，但不能重复定义组件
interface UserFormValues {
  name: string;
  username: string;
  phone?: string;
  email?: string;
  status: number; // 补充必需字段（1-正常，0-禁用）
  [key: string]: unknown; // 新增索引签名
}

// 只保留一个 User 组件定义
const User: React.FC = () => {
  const [form] = Form.useForm<UserFormValues>();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserItem | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { users, loading } = useSelector((state: RootState) => state.user);
  const { PermissionButton } = usePermission(); // 提前解构，避免闭包问题

  // 页面加载时获取用户列表
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  // 打开编辑弹窗
  const handleOpenModal = useCallback(
    (record: UserItem | null) => {
      setCurrentUser(record);
      if (record) {
        // 编辑：填充表单
        form.setFieldsValue({
          name: record.name,
          username: record.username,
          phone: record.phone,
        });
      } else {
        // 新增：重置表单
        form.resetFields();
      }
      setEditModalVisible(true);
    },
    [form]
  );

  // 关闭弹窗
  const handleCloseModal = () => {
    setEditModalVisible(false);
    setCurrentUser(null);
    form.resetFields();
  };

  // 删除用户
  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await dispatch(deleteUser(id)).unwrap();
        message.success(`删除用户 ID: ${id} 成功`);
        dispatch(fetchUsers()); // 重新加载列表
      } catch (err) {
        message.error('删除失败，请重试');
        console.error('删除用户失败：', err);
      }
    },
    [dispatch]
  );

  // 表单提交（新增/编辑）
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (currentUser) {
        // 编辑用户
        await dispatch(updateUser({ id: currentUser.id, ...values })).unwrap();
        message.success(`更新用户 ${currentUser.name} 成功`);
      } else {
        // 新增用户
        await dispatch(addUser(values)).unwrap();
        message.success(`新增用户 ${values.name} 成功`);
      }
      handleCloseModal();
      dispatch(fetchUsers()); // 重新加载列表
    } catch (error) {
      console.error('表单提交失败：', error);
      message.error('操作失败，请检查表单信息');
    }
  };

  // 退出登录
  const handleLogout = async () => {
    try {
      // await dispatch(logout()).unwrap();
      message.success('退出登录成功');
      navigate('/login', { replace: true });
    } catch (error) {
      message.error('退出登录失败，请重试');
    }
  };

  // 表格列配置
  const columns = useMemo<ColumnType<UserItem>[]>(
    () => [
      { title: 'ID', dataIndex: 'id', key: 'id', width: 80, align: 'center' },
      { title: '用户名', dataIndex: 'username', key: 'username' },
      { title: '姓名', dataIndex: 'name', key: 'name' },
      {
        title: '手机号',
        dataIndex: 'phone',
        key: 'phone',
        width: 140,
        render: (phone) => phone || '',
      },
      {
        title: '角色',
        dataIndex: 'roles',
        key: 'roles',
        render: (roles: string[]) => roles.join(','),
      },
      {
        title: '状态',
        dataIndex: 'status',
        key: 'status',
        render: (status) => (status === 1 ? <Text type="success">正常</Text> : <Text type="danger">禁用</Text>),
      },
      {
        title: '创建时间',
        dataIndex: 'createTime',
        key: 'createTime',
        render: (time) => formatDate(time, 'YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '操作',
        key: 'action',
        width: 200,
        align: 'center',
        render: (_, record) => (
          <Space size="middle">
            {/* 编辑按钮：需要 user:edit 权限 */}
            <PermissionButton permission={PermissionEnum.USER_EDIT}>
              <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenModal(record)}>
                编辑
              </Button>
            </PermissionButton>
            {/* 删除按钮：需要 user:delete 权限 */}
            <PermissionButton permission={PermissionEnum.USER_DELETE}>
              <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>
                删除
              </Button>
            </PermissionButton>
          </Space>
        ),
      },
    ],
    [handleOpenModal, handleDelete, PermissionButton]
  );

  // 表格额外配置
  const tableProps: TableProps<UserItem> = {
    columns,
    dataSource: (users || []) as readonly UserItem[],
    rowKey: 'id',
    pagination: {
      pageSize: 10,
      showSizeChanger: true,
      showTotal: (total) => `共 ${total} 条数据`,
    },
    bordered: true,
    scroll: { x: 'max-content' },
    locale: { emptyText: '暂无用户数据' },
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={2} style={{ margin: 0 }}>
          用户管理
        </Title>
        <Space>
          {/* 新增用户按钮：需要 user:add 权限 */}
          <PermissionButton permission={PermissionEnum.USER_ADD}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal(null)}>
              新增用户
            </Button>
          </PermissionButton>
          {/* 退出登录按钮 */}
          <Button type="primary" danger icon={<LogoutOutlined />} onClick={handleLogout} loading={loading}>
            退出登录
          </Button>
        </Space>
      </div>

      {/* 快速搜索表单 */}
      <Form layout="inline" style={{ marginBottom: 20 }}>
        <Form.Item name="searchName" label="姓名">
          <Input placeholder="请输入姓名搜索" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item name="searchPhone" label="手机号">
          <Input placeholder="请输入手机号搜索" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item>
          <Button type="primary">搜索</Button>
        </Form.Item>
        <Form.Item>
          <Button type="text" onClick={() => form.resetFields()}>
            重置
          </Button>
        </Form.Item>
      </Form>

      {/* 编辑/新增弹窗 */}
      <Modal
        title={currentUser ? '编辑用户' : '新增用户'}
        open={editModalVisible}
        onCancel={handleCloseModal}
        onOk={handleSubmit}
        maskClosable={false}
        destroyOnClose
      >
        <Form form={form} layout="vertical" initialValues={{ name: '', username: '', phone: '' }}>
          <Form.Item
            name="username"
            label="用户名"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, max: 20, message: '用户名长度为 3-20 位' },
            ]}
          >
            <Input placeholder="请输入用户名" disabled={!!currentUser} />
          </Form.Item>
          <Form.Item
            name="name"
            label="姓名"
            rules={[
              { required: true, message: '请输入姓名' },
              { min: 2, max: 10, message: '姓名长度为 2-10 位' },
            ]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { validator: async (_, value) => await isPhoneValid(value as string) },
            ]}
          >
            <Input placeholder="请输入11位手机号" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 用户表格 */}
      <Spin spinning={loading}>
        <Table {...tableProps} />
      </Spin>
    </div>
  );
};

export default User;
