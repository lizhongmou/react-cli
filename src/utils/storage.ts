import { message } from 'antd';
import { ENV } from '@/utils/env';

// 存储的时候会默认存到local上，如果删除的时候没有删除成功则需要传递第三个参数local
//  存储类型枚举（明确支持的存储介质）
export type StorageType = 'local' | 'session';
//  存储工具配置项
interface StorageConfig {
  defaultType: StorageType; // 全局默认存储类型
}

//  存储工具核心类（封装统一逻辑，支持切换存储类型）
class StorageTool {
  private defaultType: StorageType;
  constructor(config: StorageConfig) {
    this.defaultType = config.defaultType; // 初始化全局默认存储类型
  }

  /**
   * 获取对应的存储介质（localStorage/sessionStorage）
   * @param type 存储类型（可选，默认使用全局配置）
   */
  private getStorageMedium(type?: StorageType): Storage {
    const storageType = type || this.defaultType;
    return storageType === 'local' ? window.localStorage : window.sessionStorage;
  }

  /**
   * 存储数据
   * @param key 存储键名
   * @param value 存储值（支持任意可序列化类型）
   * @param type 存储类型（可选，覆盖全局默认）
   */
  set = <T = unknown>(key: string, value: T, type?: StorageType): void => {
    const storageMedium = this.getStorageMedium(type);
    const storageType = type || this.defaultType;

    try {
      const serializedValue = JSON.stringify(value);
      storageMedium.setItem(key, serializedValue);
    } catch (err) {
      if (ENV.isDebug) {
        console.error(`[${storageType}Storage] 存储 ${key} 失败：`, err);
      }
      message.error('数据存储失败，请重试');
    }
  };

  /**
   * 获取数据
   * @param key 存储键名
   * @param type 存储类型（可选，覆盖全局默认）
   * @returns 存储值（类型安全）/ null（无数据或失败）
   */
  get = <T = unknown>(key: string, type?: StorageType): T | null => {
    const storageMedium = this.getStorageMedium(type);
    const storageType = type || this.defaultType;

    try {
      const value = storageMedium.getItem(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (err) {
      if (ENV.isDebug) {
        console.error(`[${storageType}Storage] 获取 ${key} 失败：`, err);
      }
      message.error('数据获取失败，请重试');
      return null;
    }
  };

  /**
   * 删除指定键数据
   * @param key 存储键名
   * @param type 存储类型（可选，覆盖全局默认）
   */
  remove = (key: string, type?: StorageType): void => {
    const storageMedium = this.getStorageMedium(type);
    const storageType = type || this.defaultType;

    try {
      if (ENV.isDebug) {
        console.log(`[${storageType}Storage] 执行删除操作，键名：${key}`);
        console.log(`删除前，${key} 的值：`, storageMedium.getItem(key));
      }

      storageMedium.removeItem(key);

      if (ENV.isDebug) {
        console.log(`删除后，${key} 的值：`, storageMedium.getItem(key));
      }
    } catch (err) {
      if (ENV.isDebug) {
        console.error(`[${storageType}Storage] 删除 ${key} 失败：`, err);
      }
      message.error('数据删除失败，请重试');
    }
  };

  /**
   * 清空当前存储介质的所有数据
   * @param type 存储类型（可选，覆盖全局默认）
   */
  clear = (type?: StorageType): void => {
    const storageMedium = this.getStorageMedium(type);
    const storageType = type || this.defaultType;

    try {
      storageMedium.clear();
    } catch (err) {
      if (ENV.isDebug) {
        console.error(`[${storageType}Storage] 清空失败：`, err);
      }
      message.error('数据清空失败，请重试');
    }
  };

  /**
   * 切换全局默认存储类型（动态调整）
   * @param newType 新的默认存储类型
   */
  setDefaultType = (newType: StorageType): void => {
    this.defaultType = newType;
  };
}

/**
 * 初始化存储工具（全局默认存储类型：local，可根据需求修改）
 */
export const storage = new StorageTool({
  defaultType: 'local', // 全局默认：本地存储（持久化）
});

/**
 * 快捷工具：操作本地存储（避免与全局 localStorage 重名）
 * 等价于 storage.xxx(key, 'local')
 */
export const appLocalStorage = {
  // 改名：localStorage → appLocalStorage
  set: <T = unknown>(key: string, value: T) => storage.set(key, value, 'local'),
  get: <T = unknown>(key: string) => storage.get<T>(key, 'local'),
  remove: (key: string) => storage.remove(key, 'local'),
  clear: () => storage.clear('local'),
};

/**
 * 快捷工具：操作会话存储（避免与全局 sessionStorage 重名）
 * 等价于 storage.xxx(key, 'session')
 */
export const appSessionStorage = {
  // 改名：sessionStorage → appSessionStorage
  set: <T = unknown>(key: string, value: T) => storage.set(key, value, 'session'),
  get: <T = unknown>(key: string) => storage.get<T>(key, 'session'),
  remove: (key: string) => storage.remove(key, 'session'),
  clear: () => storage.clear('session'),
};
