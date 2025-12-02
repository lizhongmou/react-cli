// 角色枚举
export enum RoleEnum {
  ADMIN = 'admin', // 管理员（所有权限）
  OPERATOR = 'operator', // 操作员（部分权限）
  VIEWER = 'viewer', // 查看者（只读权限）
}

// 按钮权限枚举（按业务模块划分）
export enum PermissionEnum {
  // 用户管理
  USER_ADD = 'user:add',
  USER_EDIT = 'user:edit',
  USER_DELETE = 'user:delete',
  // 系统配置
  SYSTEM_CONFIG = 'system:config',
}
