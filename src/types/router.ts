import { ReactNode } from 'react';

export interface RouteItem {
  path: string; // 路由路径
  name: string; // 路由名称（菜单显示）
  component?: string; // 组件路径（如 'pages/User'）
  icon?: string; // 菜单图标（AntD 图标名称）
  children?: RouteItem[]; // 子路由
  roles?: string[]; // 可访问角色
  permissions?: string[]; // 可访问权限
  hidden?: boolean; // 是否隐藏菜单
  redirect?: string; // 重定向路径
}
