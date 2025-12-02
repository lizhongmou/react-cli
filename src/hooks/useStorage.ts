// src/hooks/useStorage.ts
import { storage } from '@/utils/index';
export {};

export const useStorage = () => {
  return {
    getItem: <T = unknown>(key: string) => storage.get<T>(key),
    setItem: <T = unknown>(key: string, value: T) => storage.set<T>(key, value),
    removeItem: (key: string) => storage.remove(key),
  };
};

// 若仅导出 hooks，无需额外空导出；若无导出，添加：
// export {};
