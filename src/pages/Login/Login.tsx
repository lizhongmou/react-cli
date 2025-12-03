import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Card, Checkbox, message, Typography } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { login, clearError, clearSavedAccount } from '@/store/slices/user';
import { RootState, AppDispatch } from '@/store';
import styles from './Login.module.css';
import PasswordStrength from '@/components/common/PasswordStrength';
import type { LoginFormValues } from '@/types/login';
import { ENV } from '@/utils/env';

const { Text } = Typography;

const Login: React.FC = () => {
  const [form] = Form.useForm<LoginFormValues>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState('');
  const { loading, error, token, savedAccount } = useSelector((state: RootState) => state.user);
  const fromPath = (location.state as { from?: string })?.from || '/home';

  // 初始化：自动填充账号密码
  useEffect((): void => {
    if (savedAccount) {
      form.setFieldsValue({
        username: savedAccount.username,
        password: savedAccount.password,
        remember: true,
      });
    }
  }, [form, savedAccount]);

  // 已登录跳转（防止重复跳转）
  // useEffect((): void => {
  //   if (token) {
  //     navigate(fromPath, { replace: true });
  //     message.success('登录成功');
  //   }
  // }, [token, navigate, fromPath]);

  // 错误提示（自动清除）
  useEffect(() => {
    if (error) {
      message.error(error);
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 3000); // 3秒后清除错误状态
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // 表单提交（类型安全 + 错误处理优化）
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields(); // 自动推导为 LoginFormValues

      if (ENV.isDebug) {
        console.log('登录提交参数：', values);
      }

      // 等待登录 Action 完成（unwrap 抛出错误）
      await dispatch(
        login({
          username: values.username,
          password: values.password,
          remember: values.remember,
        })
      ).unwrap();

      // 登录成功跳转（双重保障）
      const from = location.state?.from || '/home';
      navigate(from, { replace: true });
    } catch (err) {
      if (ENV.isDebug) {
        console.error('登录失败详情：', err);
      }
      // 统一错误提示（兼容 Redux 异步错误和表单验证错误）
      const errorMsg = (err as Error).message || '登录失败，请检查账号密码或网络状态';
      message.error(errorMsg);
    }
  };

  // 清除保存的账号密码
  const handleClearSavedAccount = () => {
    dispatch(clearSavedAccount());
    form.setFieldsValue({ password: '', remember: false });
    message.info('已清除保存的账号密码');
  };

  return (
    <div className={styles.loginContainer}>
      <Card className={styles.loginCard}>
        <div className={styles.loginHeader}>系统登录</div>
        <Form
          form={form}
          className={styles.loginForm}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ remember: false }}
          autoComplete="on" // 开启表单自动完成
        >
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input
              prefix={<UserOutlined className="site-form-item-icon" />}
              placeholder="请输入用户名（测试账号：test）"
              disabled={loading}
              autoComplete="username"
              maxLength={20}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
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
            <Input
              prefix={<LockOutlined className="site-form-item-icon" />}
              type="password"
              placeholder="请输入密码（测试密码：123456）"
              disabled={loading}
              // autoComplete="current-password"
              maxLength={20}
              autoComplete="new-password" // 禁用自动填充
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => form.validateFields(['password'])}
            />
          </Form.Item>
          {/* 密码强度检测（仅显示，不影响登录） */}
          <PasswordStrength password={form.getFieldValue('password') || ''} />
          {/* 确认密码输入框 */}
          {/* <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入密码" />
          </Form.Item> */}

          <div className={styles.rememberContainer}>
            <Form.Item name="remember" valuePropName="checked">
              <Checkbox disabled={loading}>记住账号密码（7天内有效）</Checkbox>
            </Form.Item>
            {savedAccount && (
              <Text
                className={styles.forgetPassword}
                onClick={handleClearSavedAccount}
                disabled={loading}
                style={{ cursor: 'pointer' }}
              >
                清除保存
              </Text>
            )}
          </div>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className={styles.loginButton}
              block // 按钮占满宽度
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
