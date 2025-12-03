import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/user';
// import systemReducer from './slices/system'; // 确保导入 system 切片

// 简化配置，确保 Redux 正常启动
const store = configureStore({
  reducer: {
    user: userReducer,
    // system: systemReducer, // 添加到 rootReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // 关闭序列化检查，避免 localStorage 数据报错
    }),
  devTools: true, // 开启 DevTools，便于调试
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
