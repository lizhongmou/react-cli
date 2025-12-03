/**
 * 字符串空值判断（增强工具函数）
 * @param str 字符串
 * @returns 是否为空（null/undefined/空字符串/纯空格）
 */
export const isEmptyStr = (str: string | null | undefined): boolean => {
  return str === null || str === undefined || str.trim() === '';
};
