import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { request } from '@/api';
import { ApiResponse } from '@/api/request';

export interface UserItem {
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

// 初始化状态
const initialState: UserState = {
  users: [],
  loading: false,
  error: null,
  currentUser: null,
  token: sessionStorage.getItem('token'),
  savedAccount: JSON.parse(localStorage.getItem('savedAccount') || 'null'),
};

// 登录 AsyncThunk
export const login = createAsyncThunk('user/login', async (params: LoginParams, { rejectWithValue }) => {
  try {
    const res = await request.post<LoginResponseData>('/system/login', {
      username: params.username,
      password: params.password,
    });

    if (res.code !== 200 || !res.data?.token || !res.data?.user) {
      throw new Error(res.message || '登录失败：未返回有效数据');
    }

    // 确保 user 字段完整
    const user = {
      id: res.data.user.id || `user-${Date.now()}`,
      username: res.data.user.username || params.username,
      name: res.data.user.name || params.username,
      roles: res.data.user.roles || [],
      permissions: res.data.user.permissions || [],
      ...res.data.user,
    };

    sessionStorage.setItem('token', res.data.token);
    if (params.remember) {
      localStorage.setItem('savedAccount', JSON.stringify({ username: params.username, password: params.password }));
    } else {
      localStorage.removeItem('savedAccount');
    }

    return { token: res.data.token, user };
  } catch (err: unknown) {
    const error = err as Error;
    return rejectWithValue(error.message || '登录失败，请检查账号密码');
  }
});

// 获取用户列表 AsyncThunk
export const fetchUsers = createAsyncThunk('user/fetchUsers', async (_, { rejectWithValue }) => {
  try {
    const res = await request.get<{ list: UserItem[] }>('/system/user/list');
    if (res.code !== 200 || !res.data?.list) {
      throw new Error(res.message || '获取用户列表失败');
    }
    return res.data.list;
  } catch (err: unknown) {
    const error = err as Error;
    return rejectWithValue(error.message || '获取用户列表失败');
  }
});

// 新增用户 AsyncThunk
export const addUser = createAsyncThunk('user/addUser', async (user: Omit<UserItem, 'id'>, { rejectWithValue }) => {
  try {
    const res = await request.post<UserItem>('/system/user', user);
    if (res.code !== 200 || !res.data) {
      throw new Error(res.message || '新增用户失败');
    }
    return res.data;
  } catch (err: unknown) {
    const error = err as Error;
    return rejectWithValue(error.message || '新增用户失败');
  }
});

// 更新用户 AsyncThunk
export const updateUser = createAsyncThunk('user/updateUser', async (user: UserItem, { rejectWithValue }) => {
  try {
    const res = await request.put<UserItem>(`/system/user/${user.id}`, user);
    if (res.code !== 200 || !res.data) {
      throw new Error(res.message || '编辑用户失败');
    }
    return res.data;
  } catch (err: unknown) {
    const error = err as Error;
    return rejectWithValue(error.message || '编辑用户失败');
  }
});

// 删除用户 AsyncThunk
export const deleteUser = createAsyncThunk('user/deleteUser', async (id: string, { rejectWithValue }) => {
  try {
    const res = await request.delete<unknown>(`/system/user/${id}`);
    if (res.code !== 200) {
      throw new Error(res.message || '删除用户失败');
    }
    return id;
  } catch (err: unknown) {
    const error = err as Error;
    return rejectWithValue(error.message || '删除用户失败');
  }
});

// UserSlice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    logout: (state) => {
      state.currentUser = null;
      state.token = null;
      sessionStorage.removeItem('token');
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSavedAccount: (state) => {
      state.savedAccount = null;
      localStorage.removeItem('savedAccount');
    },
  },
  extraReducers: (builder) => {
    builder
      // 登录状态处理
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // 获取用户列表状态处理
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // 新增用户状态处理
      .addCase(addUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users.push(action.payload);
      })
      .addCase(addUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // 更新用户状态处理
      .addCase(updateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.users.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // 删除用户状态处理
      .addCase(deleteUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users = state.users.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// 导出所有 action
export const { logout, clearError, clearSavedAccount } = userSlice.actions;
export default userSlice.reducer;
