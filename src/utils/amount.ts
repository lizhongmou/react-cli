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
