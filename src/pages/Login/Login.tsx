import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, Button, Input, Card, Space, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { loginApi, LoginParams } from '@/api/user';
import PasswordStrength from '@/components/common/PasswordStrength';
import { appSessionStorage } from '@/utils/storage';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();
  const [submitLoading, setSubmitLoading] = useState(false); // 登录按钮加载态

  const handleSubmit = async (values: LoginParams) => {
    setSubmitLoading(true); // 防止重复点击
    try {
      // 1. 调用模拟登录接口（只捕获接口请求错误）
      const res = await loginApi(values);
      const { token, userInfo } = res;
      console.log('登录接口返回成功：', res); // 调试日志

      // 2. 存储 Token 和用户信息（单独捕获存储错误）
      try {
        appSessionStorage.set('token', token);
        appSessionStorage.set('userInfo', userInfo);
        // console.log('存储成功：token=', token, 'userInfo=', userInfo); // 调试日志

        // 记住登录状态（持久化到 localStorage）
        if (values.remember) {
          localStorage.setItem('rememberedToken', token);
        }
      } catch (storageError) {
        console.error('存储数据失败：', storageError);
        message.warning('登录成功，但用户信息存储失败，不影响使用');
      }

      // 3. 登录成功提示 + 跳转
      message.success('登录成功！（模拟）');
      const fromPath = (location.state as { from?: string })?.from || '/home';
      navigate(fromPath, { replace: true });
    } catch (error) {
      // 只捕获接口请求失败（如账号密码错误）
      console.error('登录接口请求失败：', error);
      message.error('数据获取失败，请重新试'); // 原提示保留，仅在接口失败时显示
      form.setFieldsValue({ password: '' }); // 清空密码
    } finally {
      setSubmitLoading(false); // 关闭加载态
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f5f5f5',
      }}
    >
      <Card title="用户登录（模拟）" style={{ width: 350 }}>
        <Form form={form} onFinish={handleSubmit} initialValues={{ remember: false }}>
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名！' }]}>
            <Input prefix={<UserOutlined style={{ color: 'rgba(0,0,0,.25)' }} />} placeholder="用户名（默认：admin）" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码长度不能少于 6 位' },
              { required: true, message: '请输入密码' },
              // 这里可以添加与强度组件一致的规则（双重校验）
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value) {
                    return Promise.reject(new Error('请输入密码'));
                  }
                  // 与强度组件的最小长度保持一致
                  if (value.length < 6) {
                    return Promise.reject(new Error('密码长度不能少于6位'));
                  }
                  // 可根据强度等级添加额外校验（如要求至少中强度）
                  const { level } = PasswordStrength.calculateStrength(value, 6);
                  if (level === 'weak') {
                    return Promise.reject(new Error('密码强度过低，请增加复杂度'));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: 'rgba(0,0,0,.25)' }} />}
              placeholder="密码（默认：123456）"
              // prefix={<LockOutlined className="site-form-item-icon" />}
              type="password"
              // placeholder="请输入密码（测试密码：123456）"
              // disabled={loading}
              // autoComplete="current-password"
              maxLength={20}
              autoComplete="new-password" // 禁用自动填充
              // onChange={(e) => setPassword(e.target.value)}
              onBlur={() => form.validateFields(['password'])}
            />
          </Form.Item>
          {/* 密码强度检测（仅显示，不影响登录） */}
          <PasswordStrength password={form.getFieldValue('password') || ''} />
          <Form.Item name="remember" valuePropName="checked">
            <Space>记住登录状态</Space>
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              style={{ width: '100%' }}
              loading={submitLoading} // 加载态
            >
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
