import { useMemo } from 'react';
import { usePermission } from './usePermission';
import { PermissionButtonProps } from './type';

export const PermissionButton: React.FC<PermissionButtonProps> = ({
  requiredPermission,
  requiredRole,
  hiddenWhenNoPermission = true,
  // noPermissionTip = '无操作权限',
  // children,
  // disabled = false,
  // ...props
}) => {
  const { hasPermission, hasRole } = usePermission();

  // 权限判断逻辑：同时满足权限和角色要求（如果设置了的话）
  const hasAccess: boolean = useMemo((): boolean => {
    // 无权限要求时，默认有权限
    if (!requiredPermission && !requiredRole) return true;
    // 检查权限（未设置权限要求则默认通过）
    const permissionPass: boolean = requiredPermission ? hasPermission(requiredPermission) : true;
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
      //   <Button
      //   {...props}
      //   disabled={true} // 强制禁用
      //   title={noPermissionTip}
      // >
      //   {children}
      // </Button>
      1
    );
  }

  // 有权限时，渲染正常按钮
  return (
    //   <Button {...props} disabled={disabled}>
    //     {children}
    //   </Button>
    1
  );
};
