// 通用接口响应格式（后端返回统一结构）
export interface ApiResponse<T = unknown> {
  code: number; // 状态码（200 成功）
  message: string; // 提示信息
  data: T; // 业务数据
}

// 导出空模块标记
export {};
