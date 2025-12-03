import { message } from 'antd';

/** 登录请求参数类型 */
export interface LoginParams {
  username: string;
  password: string;
  remember?: boolean;
}

/** 登录响应数据类型 */
export interface LoginResponse {
  token: string;
  userInfo: {
    id: number;
    username: string;
    nickname: string;
    role: string;
  };
}

/**
 * 模拟登录接口（修复：确保 resolve 无错误，数据可序列化）
 */
export const loginApi = (params: LoginParams): Promise<LoginResponse> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const mockValidUsername = 'admin';
      const mockValidPassword = '123456';

      if (params.username === mockValidUsername && params.password === mockValidPassword) {
        const mockToken = `mock-token-${Date.now()}`;
        // 确保 userInfo 字段简单可序列化（无函数、循环引用等）
        const mockUserInfo = {
          id: 1,
          username: mockValidUsername,
          nickname: '管理员',
          role: 'admin',
        };

        // 只在失败时提示错误，成功时不额外提示（避免与组件提示冲突）
        resolve({ token: mockToken, userInfo: mockUserInfo });
      } else {
        // 失败时才 reject + 提示错误
        const errorMsg = '登录失败：用户名或密码错误（模拟）';
        message.error(errorMsg);
        reject(new Error(errorMsg));
      }
    }, 1000);
  });
};

// 其他接口不变...
export const logoutApi = (): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 500);
  });
};

export const getUserInfoApi = (): Promise<LoginResponse['userInfo']> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 修复：从 storage 读取时兼容 undefined
      const userInfoStr = sessionStorage.getItem('userInfo');
      const userInfo = userInfoStr ? JSON.parse(userInfoStr) : undefined;
      resolve(userInfo || { id: 1, username: 'admin', nickname: '管理员', role: 'admin' });
    }, 500);
  });
};
