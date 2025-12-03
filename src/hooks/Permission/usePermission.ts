import { useSelector } from 'react-redux';
import { RootState } from '@/store';

// 权限判断 hooks
export const usePermission = () => {
  const { currentUser } = useSelector((state: RootState) => state.user); // 从 Redux 中获取当前用户信息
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
