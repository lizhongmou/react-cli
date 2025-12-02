import _ from 'lodash';
import { message } from 'antd';
import { ENV } from '@/utils/env'; // 导入环境变量工具（用于控制 console 打印）

/**
 * 日期格式化
 * @param date 日期（ISO字符串/Date对象/时间戳）
 * @param format 格式（默认：yyyy-MM-dd HH:mm）
 * @returns 格式化后的日期字符串
 */
export const formatDate = (
  date: string | Date | number, // 支持时间戳（补充 number 类型）
  format = 'yyyy-MM-dd HH:mm'
): string => {
  // 处理不同类型的日期输入
  let targetDate: Date;
  if (typeof date === 'number') {
    targetDate = new Date(date); // 时间戳
  } else if (typeof date === 'string') {
    targetDate = date.includes('T') ? new Date(date.replace('T', ' ')) : new Date(date); // ISO 字符串兼容
  } else {
    targetDate = date; // Date 对象
  }

  // 无效日期返回空字符串
  if (isNaN(targetDate.getTime())) return '';

  const year = targetDate.getFullYear().toString();
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');
  const hour = String(targetDate.getHours()).padStart(2, '0');
  const minute = String(targetDate.getMinutes()).padStart(2, '0');
  const second = String(targetDate.getSeconds()).padStart(2, '0'); // 补充秒数支持

  // 支持更多格式占位符（yyyy/MM/dd/HH/mm/ss）
  return format
    .replace('yyyy', year)
    .replace('MM', month)
    .replace('dd', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second);
};

/**
 * 本地存储工具（增强错误处理 + 类型安全）
 */
export const storage = {
  /**
   * 设置存储
   * @param key 存储键名
   * @param value 存储值（支持任意可序列化类型）
   */
  set: <T = unknown>(key: string, value: T): void => {
    try {
      // 处理循环引用等序列化失败场景
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(key, serializedValue);
    } catch (err) {
      if (ENV.isDebug) {
        console.error(`存储 ${key} 失败：`, err);
      }
      message.error('数据存储失败，请重试');
    }
  },

  /**
   * 获取存储
   * @param key 存储键名
   * @returns 存储值（泛型类型，默认 unknown）
   */
  get: <T = unknown>(key: string): T | null => {
    try {
      const value = localStorage.getItem(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (err) {
      if (ENV.isDebug) {
        console.error(`获取 ${key} 失败：`, err);
      }
      message.error('数据获取失败，请重试');
      return null;
    }
  },

  /**
   * 删除存储
   * @param key 存储键名
   */
  remove: (key: string): void => {
    localStorage.removeItem(key);
  },

  /**
   * 清空所有存储（新增，增强功能）
   */
  clear: (): void => {
    localStorage.clear();
  },
};

/**
 * 防抖函数（类型安全 + 优化 this 绑定）
 * @param func 目标函数
 * @param wait 等待时间（ms，默认300）
 * @returns 防抖后的函数
 */
export const debounce = <T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait = 300
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait); // 扩展运算符替换 apply
  };
};

/**
 * 节流函数（类型安全 + 优化时间计算）
 * @param func 目标函数
 * @param wait 等待时间（ms，默认500）
 * @returns 节流后的函数
 */
export const throttle = <T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait = 500
): ((...args: Parameters<T>) => void) => {
  let lastTime = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastTime >= wait) {
      lastTime = now;
      func(...args); // 扩展运算符替换 apply
    }
  };
};

/**
 * 深拷贝（基于 lodash，类型安全）
 * @param obj 要拷贝的对象
 * @returns 拷贝后的对象（与原对象类型一致）
 */
export const deepClone = <T = unknown>(obj: T): T => {
  return _.cloneDeep(obj);
};

/**
 * 手机号验证（异步验证，支持表单校验）
 * @param phone 手机号
 * @returns Promise（成功 resolve，失败 reject 错误信息）
 */
export const isPhoneValid = (phone: string): Promise<void> => {
  const phoneReg = /^1[3-9]\d{9}$/;

  if (!phone.trim()) {
    return Promise.reject(new Error('请输入手机号'));
  }

  if (!phoneReg.test(phone.trim())) {
    return Promise.reject(new Error('请输入正确的11位手机号'));
  }

  return Promise.resolve();
};

/**
 * 邮箱验证（同步验证）
 * @param email 邮箱
 * @returns 是否有效
 */
export const isEmailValid = (email: string): boolean => {
  if (!email.trim()) return false; // 空邮箱返回无效
  const reg = /^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+\.[a-zA-Z]{2,}$/; // 增强正则（支持多级域名）
  return reg.test(email.trim());
};

/**
 * 金额格式化（保留2位小数 + 千分位分隔 + 异常处理）
 * @param amount 金额（数字/字符串）
 * @param decimal 保留小数位数（默认2）
 * @returns 格式化后的金额字符串
 */
export const formatAmount = (amount: number | string, decimal = 2): string => {
  // 处理输入类型和空值
  if (!amount && amount !== 0) return '0'.padEnd(decimal + 1, '.0');

  const num = typeof amount === 'string' ? parseFloat(amount.trim()) : amount;

  // 无效数字返回默认值
  if (isNaN(num)) return '0'.padEnd(decimal + 1, '.0');

  // 保留指定小数位
  const fixedNum = num.toFixed(decimal);

  // 千分位分隔（针对整数部分）
  const [integerPart, decimalPart] = fixedNum.split('.');
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // 拼接小数部分（如果需要）
  return decimal > 0 ? `${formattedInteger}.${decimalPart}` : formattedInteger;
};

/**
 * 新增：字符串空值判断（增强工具函数）
 * @param str 字符串
 * @returns 是否为空（null/undefined/空字符串/纯空格）
 */
export const isEmptyStr = (str: string | null | undefined): boolean => {
  return str === null || str === undefined || str.trim() === '';
};
