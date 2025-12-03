interface UserItem {
  id: string;
  username: string;
  name: string;
  phone?: string;
  email?: string;
  status?: number;
  roles?: string[];
  createTime?: string;
  permissions?: string[];
  [key: string]: unknown;
}
interface LoginParams {
  username: string;
  password: string;
  remember?: boolean;
}

interface LoginResponseData {
  token: string;
  user: UserItem; // 确保 user 是完整的 UserItem 类型
}

// 完善 UserState 类型
interface UserState {
  users: UserItem[];
  loading: boolean;
  error: string | null;
  currentUser: UserItem | null;
  token: string | null;
  savedAccount: { username: string; password: string } | null;
}
export type { UserItem, LoginParams, LoginResponseData, UserState };
