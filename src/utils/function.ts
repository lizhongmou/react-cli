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
 * 防抖函数（类型安全）
 * @param func 目标函数
 * @param wait 等待时间（ms，默认300）
 * @returns 防抖后的函数
 */
export const debounce111 = <T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait = 300
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
