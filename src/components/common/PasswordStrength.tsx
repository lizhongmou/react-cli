import React from 'react';
import { Progress } from 'antd';

// 只保留一个接口定义
interface PasswordStrengthProps {
  password: string;
}

// 只保留一个组件定义
const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password }) => {
  // 计算密码强度逻辑
  const calculateStrength = (pwd: string) => {
    if (pwd.length < 6) return 0;
    let score = 1;
    if (pwd.match(/[A-Z]/)) score++;
    if (pwd.match(/[0-9]/)) score++;
    if (pwd.match(/[^A-Za-z0-9]/)) score++;
    return (score / 4) * 100;
  };

  const strength = calculateStrength(password);
  const status: 'success' | 'active' | 'exception' = strength > 70 ? 'success' : strength > 40 ? 'active' : 'exception';

  return (
    <div style={{ marginTop: 8 }}>
      <Progress percent={strength} status={status} size="small" strokeWidth={6} showInfo={false} />
    </div>
  );
};

export default PasswordStrength;
