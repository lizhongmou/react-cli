import React from 'react';
import { Progress } from 'antd';
import styled from 'styled-components';

// 强度文本样式（通过 attrs 注入自定义属性，解决类型报错）
const StrengthText = styled.span.attrs<{ $status: 'weak' | 'medium' | 'strong' | 'empty' }>(() => ({}))`
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: ${(props) => {
    switch (props.$status) {
      case 'strong':
        return '#52c41a'; // 成功绿
      case 'medium':
        return '#faad14'; // 警告橙
      case 'weak':
        return '#ff4d4f'; // 错误红
      default:
        return '#8c8c8c'; // 灰色（未输入）
    }
  }};
`;

// 组件 props 类型
interface PasswordStrengthProps {
  password: string; // 密码输入值（实时传递）
  minLength?: number; // 最小密码长度（默认6）
  showText?: boolean; // 是否显示强度文本（默认true）
  showProgress?: boolean; // 是否显示进度条（默认true）
}

// 核心组件（暴露静态方法供外部表单校验）
const PasswordStrength: React.FC<PasswordStrengthProps> & {
  calculateStrength: (
    pwd: string,
    minLength?: number
  ) => {
    score: number;
    level: 'empty' | 'weak' | 'medium' | 'strong';
  };
} = ({ password, minLength = 6, showText = true, showProgress = true }) => {
  /**
   * 密码强度计算核心逻辑
   * 维度：长度、大小写、数字、特殊字符、重复字符惩罚
   */
  const calculateStrength = (pwd: string) => {
    let score = 0;

    // 1. 空密码/长度不足
    if (!pwd || pwd.length < minLength) {
      return { score: 0, level: 'empty' as const };
    }

    // 2. 长度加分（越长分越高）
    if (pwd.length >= minLength && pwd.length < 10) score += 25;
    if (pwd.length >= 10 && pwd.length < 14) score += 35;
    if (pwd.length >= 14) score += 45;

    // 3. 大小写字母加分
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    if (hasUpper && hasLower) score += 20;
    else if (hasUpper || hasLower) score += 10;

    // 4. 数字加分
    if (/\d/.test(pwd)) score += 15;

    // 5. 特殊字符加分（!@#$%^&*()_+-=[]{}|;:,.?~`）
    if (/[^A-Za-z0-9]/.test(pwd)) score += 20;

    // 6. 重复字符惩罚（连续3个及以上重复，如 "aaa" "111"）
    if (/(\w)\1{2,}/.test(pwd)) score -= 10;

    // 7. 限制分数范围（0-100）
    score = Math.max(0, Math.min(100, score));

    // 8. 强度分级
    if (score < 34) return { score, level: 'weak' as const };
    if (score < 67) return { score, level: 'medium' as const };
    return { score, level: 'strong' as const };
  };

  // 计算强度和等级
  const { score, level } = calculateStrength(password);

  // 进度条状态映射
  const getProgressStatus = (): 'success' | 'active' | 'exception' | 'normal' => {
    switch (level) {
      case 'strong':
        return 'success';
      case 'medium':
        return 'active';
      case 'weak':
        return 'exception';
      default:
        return 'normal';
    }
  };

  // 强度文本提示（引导用户）
  const getStrengthText = (): string => {
    switch (level) {
      case 'strong':
        return '✅ 强：密码安全度高，包含字母、数字、特殊字符';
      case 'medium':
        return '⚠️ 中：强度达标，建议增加特殊字符提升安全性';
      case 'weak':
        return '❌ 弱：过于简单！请至少包含字母+数字（6位以上）';
      default:
        return `请输入至少${minLength}位密码`;
    }
  };

  return (
    <div style={{ marginTop: 8 }}>
      {/* 强度文本提示 */}
      {showText && <StrengthText $status={level}>{getStrengthText()}</StrengthText>}

      {/* 强度进度条 */}
      {showProgress && (
        <Progress percent={score} status={getProgressStatus()} size="small" strokeWidth={6} showInfo={false} />
      )}
    </div>
  );
};

// 暴露静态方法：供外部表单校验时调用（无需渲染组件即可计算强度）
PasswordStrength.calculateStrength = (pwd: string, minLength = 6) => {
  let score = 0;
  if (!pwd || pwd.length < minLength) {
    return { score: 0, level: 'empty' };
  }
  if (pwd.length >= minLength && pwd.length < 10) score += 25;
  if (pwd.length >= 10 && pwd.length < 14) score += 35;
  if (pwd.length >= 14) score += 45;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  if (hasUpper && hasLower) score += 20;
  else if (hasUpper || hasLower) score += 10;
  if (/\d/.test(pwd)) score += 15;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 20;
  if (/(\w)\1{2,}/.test(pwd)) score -= 10;
  score = Math.max(0, Math.min(100, score));
  if (score < 34) return { score, level: 'weak' };
  if (score < 67) return { score, level: 'medium' };
  return { score, level: 'strong' };
};

export default PasswordStrength;
