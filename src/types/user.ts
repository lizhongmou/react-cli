// src/types/user.ts
export interface UserInfo {
  id: string;
  username: string;
  name: string;
  roles: string[];
  permissions?: string[]; // 新增可选属性
}
