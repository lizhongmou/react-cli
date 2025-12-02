import { request } from '@/api';
import { ApiResponse } from '@/types/api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'; // 导入 PayloadAction

// 系统配置类型
export interface SystemConfig {
  theme: 'light' | 'dark'; // 主题（light/dark）
  layout: 'side' | 'top'; // 布局方式（侧边栏/顶部导航）
  fixedHeader: boolean; // 是否固定头部
  showSidebar: boolean; // 是否显示侧边栏
}

// 系统状态类型
interface SystemState {
  config: SystemConfig;
  loading: boolean; // 异步操作加载状态
  notificationCount: number; // 未读通知数
}

// 初始状态
const initialState: SystemState = {
  config: {
    theme: 'light',
    layout: 'side',
    fixedHeader: true,
    showSidebar: true,
  },
  loading: false,
  notificationCount: 0,
};

// 从后端获取系统配置（修复 any 类型）
export const fetchSystemConfig = createAsyncThunk<
  Partial<SystemConfig>, // 成功返回类型
  void, // 参数类型
  { rejectValue: string } // 失败返回类型
>('system/fetchConfig', async (_, { rejectWithValue }) => {
  try {
    // 直接请求 Partial<SystemConfig>，通过 ApiResponse 包装
    const res = await request.get<ApiResponse<Partial<SystemConfig>>>('/system/config');

    // 假设 request 已处理 Axios 响应，res 直接是 ApiResponse<Partial<SystemConfig>>
    if (res.code !== 200) {
      throw new Error(res.message || '获取系统配置失败');
    }

    return res.data; // 返回 Partial<SystemConfig>
  } catch (err: unknown) {
    const error = err as Error;
    return rejectWithValue(error.message || '获取系统配置失败');
  }
});

// 创建系统切片
// 修正 extraReducers 类型
const systemSlice = createSlice({
  name: 'system',
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.config.theme = action.payload;
      localStorage.setItem('theme', action.payload);
    },
    setNotificationCount: (state, action) => {
      state.notificationCount = action.payload;
    },
    updateLayoutConfig: (state, action) => {
      state.config = { ...state.config, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSystemConfig.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSystemConfig.fulfilled, (state, action) => {
        state.loading = false;
        state.config = { ...state.config, ...action.payload };
        // 此时 action.payload 是 Partial<SystemConfig>，可安全访问 theme
        if (action.payload.theme) {
          localStorage.setItem('theme', action.payload.theme);
        }
      })
      .addCase(fetchSystemConfig.rejected, (state) => {
        state.loading = false;
      });
  },
});

// 导出 Action
export const { setTheme, setNotificationCount, updateLayoutConfig } = systemSlice.actions;

export default systemSlice.reducer;
