export * from './date'; // 导出 date.ts 所有导出项（如 formatDate）
export * from './storage'; // 导出 storage.ts 所有导出项（如 storage 对象）
export * from './function'; // 导出 function.ts 所有导出项（如 debounce、throttle）
export * from './clone'; // 导出 clone.ts 所有导出项（如 deepClone）
export * from './validator'; // 导出 validator.ts 所有导出项（如 isPhoneValid、isEmailValid）
export * from './amount'; // 导出 amount.ts 所有导出项（如 formatAmount）
export * from './string'; // 导出 string.ts 所有导出项（如 isEmptyStr）

// 补充：如果某个模块有命名冲突，可单独重命名导出（示例）
// 假设 date.ts 和 string.ts 都有 format 函数，需这样处理：
// export * as dateUtils from './date'; // 命名空间导出，使用时 dateUtils.format()
// export { format as stringFormat } from './string'; // 重命名导出
