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
