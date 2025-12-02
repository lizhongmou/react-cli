// 问题：'ReactNode' is defined but never used
// 修复：要么使用 ReactNode，要么删除导入
import { ReactNode } from 'react'; // 如果用不到，直接删除这行

export interface RouteItem {
  path: string;
  name: string;
  component?: string;
  icon?: string;
  children?: RouteItem[];
  roles?: string[];
  permissions?: string[];
  hidden?: boolean;
  redirect?: string;
}
