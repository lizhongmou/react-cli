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

  const year: string = targetDate.getFullYear().toString();
  const month: string = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day: string = String(targetDate.getDate()).padStart(2, '0');
  const hour: string = String(targetDate.getHours()).padStart(2, '0');
  const minute: string = String(targetDate.getMinutes()).padStart(2, '0');
  const second: string = String(targetDate.getSeconds()).padStart(2, '0'); // 补充秒数支持

  // 支持更多格式占位符（yyyy/MM/dd/HH/mm/ss）
  return format
    .replace('yyyy', year)
    .replace('MM', month)
    .replace('dd', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second);
};
