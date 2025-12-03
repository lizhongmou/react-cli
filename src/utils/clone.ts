import _ from 'lodash';

/**
 * 深拷贝（基于 lodash，类型安全）
 * @param obj 要拷贝的对象
 * @returns 拷贝后的对象（与原对象类型一致）
 */
export const deepClone = <T = unknown>(obj: T): T => {
  return _.cloneDeep(obj);
};
