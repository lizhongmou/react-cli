import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, CheckCircleOutlined } from '@ant-design/icons';
import PasswordStrength from '@/components/common/PasswordStrength';
import { debounce } from '@/utils'; // 导入防抖工具（可选优化）
import styled from 'styled-components';

// 表单容器样式（优化布局和视觉）
const FormCard = styled(Card)`
  max-width: 520px;
  margin: 60px auto;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  border: none;
`;

// 表单标题样式
const FormTitle = styled.h2`
  text-align: center;
  margin-bottom: 24px;
  color: #1890ff;
  font-weight: 600;
`;

// 提交按钮样式
const SubmitButton = styled(Button)`
  height: 44px;
  font-size: 16px;
`;

const RegisterForm: React.FC = () => {
  const [form] = Form.useForm();
  const [password, setPassword] = useState(''); // 实时存储密码输入值
  const [confirmPassword, setConfirmPassword] = useState(''); // 确认密码

  // 防抖优化：输入停止300ms后再更新状态（减少强度计算次数，可选）
  const debouncedSetPassword = debounce((value: string) => {
    setPassword(value);
  }, 300);

  // 表单提交逻辑
  const handleSubmit = async (values: { username: string; password: string }) => {
    try {
      // 模拟接口请求（实际项目替换为真实注册接口）
      console.log('注册参数：', values);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      message.success('注册成功！即将跳转到登录页');
      // 跳转登录页（需导入 useNavigate）
      // navigate('/login');
    } catch (error) {
      message.error('注册失败，请重试');
    }
  };

  return (
    <FormCard bordered={false}>
      <FormTitle>用户注册</FormTitle>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{ username: '', password: '', confirmPassword: '' }}
        scrollToFirstError // 校验失败时滚动到第一个错误字段
      >
        {/* 用户名输入框 */}
        <Form.Item
          name="username"
          label="用户名"
          rules={[
            { required: true, message: '请输入用户名' },
            { min: 3, max: 20, message: '用户名长度需在3-20位之间' },
            { pattern: /^[a-zA-Z0-9_]{3,20}$/, message: '用户名仅支持字母、数字和下划线' },
          ]}
        >
          <Input
            prefix={<UserOutlined style={{ color: '#1890ff' }} />}
            placeholder="请输入3-20位用户名（字母/数字/下划线）"
            size="large"
          />
        </Form.Item>

        {/* 密码输入框（核心：实时传递输入值给强度组件） */}
        <Form.Item
          name="password"
          label="密码"
          rules={[
            { required: true, message: '请输入密码' },
            { min: 6, max: 20, message: '密码长度需在6-20位之间' },
            // 联动强度组件校验：密码强度至少为「中」
            () => ({
              validator(_, value) {
                if (!value) return Promise.reject(new Error('请输入密码'));
                const { level } = PasswordStrength.calculateStrength(value, 6);
                if (level === 'weak') {
                  return Promise.reject(new Error('密码强度过低，请增加复杂度（如字母+数字+特殊字符）'));
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined style={{ color: '#1890ff' }} />}
            placeholder="请输入6-20位密码（字母+数字更佳）"
            size="large"
            // 实时同步输入值（防抖优化可选）
            onChange={(e) => debouncedSetPassword(e.target.value)}
            // 失去焦点时触发表单校验
            onBlur={() => form.validateFields(['password'])}
          />
          {/* 密码强度检测组件：实时响应输入变化 */}
          <PasswordStrength password={password} minLength={6} />
        </Form.Item>

        {/* 确认密码输入框 */}
        <Form.Item
          name="confirmPassword"
          label="确认密码"
          dependencies={['password']} // 依赖密码字段，密码变化时重新校验
          rules={[
            { required: true, message: '请确认密码' },
            // 校验两次密码一致
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value) return Promise.reject(new Error('请确认密码'));
                if (value !== getFieldValue('password')) {
                  return Promise.reject(new Error('两次输入的密码不一致'));
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<CheckCircleOutlined style={{ color: '#1890ff' }} />}
            placeholder="请再次输入密码"
            size="large"
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </Form.Item>

        {/* 提交按钮 */}
        <Form.Item>
          <SubmitButton type="primary" htmlType="submit" block size="large">
            注册账号
          </SubmitButton>
        </Form.Item>

        {/* 已有账号引导 */}
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <span>已有账号？</span>
          <a href="/login" style={{ color: '#1890ff', marginLeft: 4 }}>
            立即登录
          </a>
        </div>
      </Form>
    </FormCard>
  );
};

export default RegisterForm;
