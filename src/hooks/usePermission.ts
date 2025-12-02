// src/hooks/usePermission.ts
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import React, { useMemo } from 'react';
import Button, { type ButtonProps } from 'antd'; // 导入 Button 组件和其 props 类型

// 权限判断 hooks
export const usePermission = () => {
  // 从 Redux 中获取当前用户信息
  const { currentUser } = useSelector((state: RootState) => state.user);
  const userRoles = currentUser?.roles || [];
  const userPermissions = currentUser?.permissions || [];

  // 判断是否拥有指定权限
  const hasPermission = (permission: string) => {
    return userPermissions.includes(permission);
  };

  // 判断是否拥有指定角色
  const hasRole = (role: string) => {
    return userRoles.includes(role);
  };

  return { hasPermission, hasRole, userRoles, userPermissions };
};

// 带权限控制的按钮组件 Props 类型
interface PermissionButtonProps extends ButtonProps {
  /** 所需权限（拥有该权限才显示按钮） */
  requiredPermission?: string;
  /** 所需角色（拥有该角色才显示按钮） */
  requiredRole?: string;
  /** 无权限时是否隐藏按钮（默认 true，false 则禁用） */
  hiddenWhenNoPermission?: boolean;
  /** 无权限时的提示文本（hover 显示） */
  noPermissionTip?: string;
}

// 带权限控制的按钮组件实现
export const PermissionButton: React.FC<PermissionButtonProps> = ({
  requiredPermission,
  requiredRole,
  hiddenWhenNoPermission = true,
  noPermissionTip = '无操作权限',
  children,
  disabled = false,
  ...props
}) => {
  const { hasPermission, hasRole } = usePermission();

  // 权限判断逻辑：同时满足权限和角色要求（如果设置了的话）
  const hasAccess = useMemo(() => {
    // 无权限要求时，默认有权限
    if (!requiredPermission && !requiredRole) return true;

    // 检查权限（未设置权限要求则默认通过）
    const permissionPass = requiredPermission ? hasPermission(requiredPermission) : true;
    // 检查角色（未设置角色要求则默认通过）
    const rolePass = requiredRole ? hasRole(requiredRole) : true;

    return permissionPass && rolePass;
  }, [requiredPermission, requiredRole, hasPermission, hasRole]);

  // 无权限时的处理
  if (!hasAccess) {
    // 无权限且需要隐藏时返回 null
    if (hiddenWhenNoPermission) return null;

    // 无权限但不隐藏时，显示禁用状态的按钮
    return (
      <Button
        {...props}
        disabled={true} // 强制禁用
        title={noPermissionTip}
      >
        {children}
      </Button>
    );
  }

  // 有权限时，渲染正常按钮
  return (
    <Button {...props} disabled={disabled}>
      {children}
    </Button>
  );
};

// 导出组件类型
export type { PermissionButtonProps };
