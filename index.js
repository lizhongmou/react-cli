#!/usr/bin/env node

const { program } = require("commander");
const inquirer = require("inquirer");
const download = require("download-git-repo");
const fs = require("fs-extra");
const path = require("path");
const chalk = require("chalk");
const ora = require("ora");
const logSymbols = require("log-symbols");
const { execSync } = require("child_process");

program
  .version(require("./package.json").version, "-v, --version")
  .description("自定义 React 脚手架（支持 17/18/19 + TS/JS + 业务依赖）");

// 核心依赖映射（按 React 版本和语言适配，补充 @ant-design/icons）
const depsMap = {
  react17: {
    js: [
      "react@17.0.2",
      "react-dom@17.0.2",
      "react-router-dom@5.3.4",
      "@reduxjs/toolkit@1.9.7",
      "react-redux@7.2.9",
      "axios@1.6.8",
      "lodash@4.17.21",
      "date-fns@2.30.0",
      "antd@4.24.16",
      "@ant-design/icons@4.8.0", // React17 适配 antd4 的 icons 版本
    ],
    ts: [
      "react@17.0.2",
      "react-dom@17.0.2",
      "react-router-dom@5.3.4",
      "@reduxjs/toolkit@1.9.7",
      "react-redux@7.2.9",
      "axios@1.6.8",
      "lodash@4.17.21",
      "date-fns@2.30.0",
      "antd@4.24.16",
      "@ant-design/icons@4.8.0",
      "typescript@4.9.5",
      "@types/react@17.0.79",
      "@types/react-dom@17.0.25",
      "@types/react-router-dom@5.3.3",
      "@types/lodash@4.14.202",
      "@types/node@18.19.3",
      "@types/react-redux@7.1.33",
    ],
  },
  react18: {
    js: [
      "react@18.3.1",
      "react-dom@18.3.1",
      "react-router-dom@6.23.1",
      "@reduxjs/toolkit@1.9.7",
      "react-redux@8.1.3",
      "axios@1.6.8",
      "lodash@4.17.21",
      "date-fns@2.30.0",
      "antd@5.18.1",
      "@ant-design/icons@5.3.7", // AntD v5 独立 icons 依赖
    ],
    ts: [
      "react@18.3.1",
      "react-dom@18.3.1",
      "react-router-dom@6.23.1",
      "@reduxjs/toolkit@1.9.7",
      "react-redux@8.1.3",
      "axios@1.6.8",
      "lodash@4.17.21",
      "date-fns@2.30.0",
      "antd@5.18.1",
      "@ant-design/icons@5.3.7",
      "typescript@5.4.5",
      "@types/react@18.3.3",
      "@types/react-dom@18.3.0",
      "@types/react-router-dom@5.3.3",
      "@types/lodash@4.14.202",
      "@types/node@20.14.2",
      "@types/react-redux@7.1.33",
    ],
  },
  react19: {
    js: [
      "react@19.0.0-rc.6",
      "react-dom@19.0.0-rc.6",
      "react-router-dom@6.23.1",
      "@reduxjs/toolkit@2.2.5",
      "react-redux@9.1.2",
      "axios@1.6.8",
      "lodash@4.17.21",
      "date-fns@2.30.0",
      "antd@5.18.1",
      "@ant-design/icons@5.3.7",
    ],
    ts: [
      "react@19.0.0-rc.6",
      "react-dom@19.0.0-rc.6",
      "react-router-dom@6.23.1",
      "@reduxjs/toolkit@2.2.5",
      "react-redux@9.1.2",
      "axios@1.6.8",
      "lodash@4.17.21",
      "date-fns@2.30.0",
      "antd@5.18.1",
      "@ant-design/icons@5.3.7",
      "typescript@5.4.5",
      "@types/react@18.3.3",
      "@types/react-dom@18.3.0",
      "@types/react-router-dom@5.3.3",
      "@types/lodash@4.14.202",
      "@types/node@20.14.2",
      "@types/react-redux@7.1.33",
    ],
  },
};

// 基础模板仓库（Gitee 镜像，解决 GitHub 访问问题）
const baseTemplateRepo = {
  js: "direct:https://gitee.com/mirrors/vite-react-template.git",
  ts: "direct:https://gitee.com/mirrors/vite-react-ts-template.git",
};

program
  .command("create <project-name>")
  .description("创建 React 项目（支持 17/18/19 + TS/JS + 业务依赖）")
  .action(async (projectName) => {
    // 步骤1：增强交互（React 版本、语言、UI 组件）
    const answers = await inquirer.prompt([
      {
        type: "list",
        name: "reactVersion",
        message: "请选择 React 版本",
        choices: [
          { name: "React 17（稳定版，兼容旧项目）", value: "react17" },
          { name: "React 18（当前主流版，支持并发渲染）", value: "react18" },
          { name: "React 19（预览版，支持新特性）", value: "react19" },
        ],
      },
      {
        type: "list",
        name: "language",
        message: "请选择语言类型",
        choices: [
          { name: "TypeScript（推荐，类型安全）", value: "ts" },
          { name: "JavaScript（灵活，快速开发）", value: "js" },
        ],
      },
      {
        type: "confirm",
        name: "needAntd",
        message: "是否需要集成 Ant Design UI 组件库？",
        default: true,
      },
      {
        type: "confirm",
        name: "installDeps",
        message: "是否自动安装依赖？",
        default: true,
      },
    ]);

    const { reactVersion, language, needAntd, installDeps } = answers;
    const projectPath = path.resolve(process.cwd(), projectName);

    // 步骤2：检查项目目录是否存在
    if (fs.existsSync(projectPath)) {
      console.log(
        logSymbols.error,
        chalk.red(`错误：项目目录 ${projectName} 已存在！`)
      );
      process.exit(1);
    }

    const spinner = ora(chalk.blue("正在下载基础模板...")).start();
    try {
      // 步骤3：下载基础模板（Vite + React 基础结构）
      await new Promise((resolve, reject) => {
        download(
          baseTemplateRepo[language],
          projectPath,
          { clone: true },
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
      spinner.succeed(chalk.green("基础模板下载完成！"));

      // 步骤4：注入业务级目录和代码（src/api、src/store、src/routes 等）
      spinner.text = chalk.blue("正在注入业务代码...");
      spinner.start();
      await injectBusinessCode(projectPath, reactVersion, language, needAntd);
      spinner.succeed(chalk.green("业务代码注入完成！"));

      // 步骤5：安装适配的依赖（替换基础模板的依赖）
      if (installDeps) {
        spinner.text = chalk.blue("正在安装依赖...");
        spinner.start();

        // 筛选依赖（不需要 AntD 则移除 antd 和 icons）
        let deps = depsMap[reactVersion][language];
        if (!needAntd) {
          deps = deps.filter(
            (dep) =>
              !dep.startsWith("antd@") && !dep.startsWith("@ant-design/icons@")
          );
        }

        // 安装依赖（使用 npm/pnpm/yarn 自动检测）
        const pkgManager = fs.existsSync(
          path.resolve(process.cwd(), "pnpm-lock.yaml")
        )
          ? "pnpm"
          : fs.existsSync(path.resolve(process.cwd(), "yarn.lock"))
          ? "yarn"
          : "npm";

        // 先卸载基础模板的冲突依赖，再安装适配依赖
        execSync(`${pkgManager} uninstall react react-dom`, {
          cwd: projectPath,
          stdio: "ignore",
        });
        execSync(`${pkgManager} install ${deps.join(" ")}`, {
          cwd: projectPath,
          stdio: "ignore",
        });

        spinner.succeed(chalk.green(`依赖安装完成（使用 ${pkgManager}）！`));
      }

      // 步骤6：输出成功信息和使用指南
      console.log(
        "\n" + logSymbols.success,
        chalk.green("React 项目创建成功！")
      );
      console.log("\n📦 内置核心依赖：");
      console.log(chalk.cyan(`  - React ${reactVersion.replace("react", "")}`));
      console.log(
        chalk.cyan(
          `  - 语言：${language === "ts" ? "TypeScript" : "JavaScript"}`
        )
      );
      console.log(chalk.cyan(`  - 路由：react-router-dom`));
      console.log(chalk.cyan(`  - 状态管理：@reduxjs/toolkit + react-redux`));
      console.log(chalk.cyan(`  - 网络请求：axios（已封装拦截器）`));
      console.log(chalk.cyan(`  - 工具库：lodash + date-fns`));
      if (needAntd) {
        console.log(chalk.cyan(`  - UI 组件：antd + @ant-design/icons`));
      }

      console.log("\n🚀 下一步操作：");
      console.log(chalk.cyan(`  cd ${projectName}`));
      console.log(
        chalk.cyan(
          `  ${
            installDeps ? "" : `${pkgManager} install && `
          }${pkgManager} run dev`
        )
      );
    } catch (err) {
      spinner.fail(chalk.red("操作失败！"));
      console.error(logSymbols.error, chalk.red(err.message || "未知错误"));
      // 清理失败的项目目录
      if (fs.existsSync(projectPath)) {
        fs.removeSync(projectPath);
      }
      process.exit(1);
    }
  });

program.parse(process.argv);

/**
 * 注入业务级代码（目录结构 + 封装代码）
 * @param {string} projectPath 项目路径
 * @param {string} reactVersion React 版本
 * @param {string} language 语言类型（ts/js）
 * @param {boolean} needAntd 是否需要 AntD
 */
async function injectBusinessCode(
  projectPath,
  reactVersion,
  language,
  needAntd
) {
  const srcPath = path.join(projectPath, "src");
  const helperPath = path.join(__dirname, "template-helpers");

  // 1. 创建完整业务目录
  const dirs = [
    "api",
    "store",
    "store/slices",
    "routes",
    "components",
    "utils",
    "pages",
    "styles",
    "types",
  ];
  dirs.forEach((dir) => {
    const dirPath = path.join(srcPath, dir);
    fs.ensureDirSync(dirPath);
  });

  // 2. 复制模板文件（含所有核心模块）
  const copyTemplate = (from, to) => {
    const fromPath = path.join(helperPath, from);
    const toPath = path.join(srcPath, to);
    // 适配 TS/JS 后缀
    const toPathWithExt = to
      .replace(/\.tsx?/, `.${language}x`)
      .replace(/\.ts/, `.${language}`);
    // 确保目标目录存在
    fs.ensureDirSync(path.dirname(toPathWithExt));
    // 复制文件（模板文件不存在时跳过，避免报错）
    if (fs.existsSync(fromPath)) {
      fs.copyFileSync(fromPath, toPathWithExt);
    } else {
      console.log(chalk.yellow(`警告：模板文件 ${fromPath} 不存在，跳过复制`));
    }
  };

  // 复制核心业务模块
  copyTemplate("store/index.ts", "store/index.ts");
  copyTemplate("store/slices/user.ts", "store/slices/user.ts");
  copyTemplate("api/request.ts", "api/request.ts");
  copyTemplate("utils/index.ts", "utils/index.ts");
  copyTemplate("types/global.d.ts", "types/global.d.ts");
  copyTemplate("components/Layout.tsx", "components/Layout.tsx");
  copyTemplate("components/Layout.css", "components/Layout.css");
  copyTemplate("components/PrivateRoute.tsx", "components/PrivateRoute.tsx");
  copyTemplate("pages/Home.tsx", "pages/Home.tsx");
  copyTemplate("pages/Login.tsx", "pages/Login.tsx");
  copyTemplate("pages/User.tsx", "pages/User.tsx");
  copyTemplate("pages/NotFound.tsx", "pages/NotFound.tsx");
  copyTemplate("styles/global.css", "styles/global.css");

  // 3. 生成动态业务代码（覆盖基础模板）
  const codeGenerators = [
    {
      path: "api/request",
      generator: language === "ts" ? getAxiosTsCode : getAxiosJsCode,
    },
    {
      path: "store/index",
      generator: language === "ts" ? getStoreTsCode : getStoreJsCode,
      params: [reactVersion],
    },
    {
      path: "store/slices/user",
      generator: language === "ts" ? getUserSliceTsCode : getUserSliceJsCode,
    },
    {
      path: "routes/index",
      generator: language === "ts" ? getRouterTsCode : getRouterJsCode,
      params: [reactVersion],
    },
    {
      path: `main.${language}x`,
      generator: language === "ts" ? getMainTsCode : getMainJsCode,
      params: [reactVersion, needAntd],
    },
    {
      path: `App.${language}x`,
      generator: language === "ts" ? getAppTsCode : getAppJsCode,
      params: [needAntd],
    },
    {
      path: "utils/index",
      generator: language === "ts" ? getUtilsTsCode : getUtilsJsCode,
    },
  ];

  codeGenerators.forEach(({ path: codePath, generator, params = [] }) => {
    const fullPath = path.join(srcPath, `${codePath}.${language}`);
    const code = generator(...params);
    fs.writeFileSync(fullPath, code);
  });

  // 4. 生成环境变量文件
  fs.writeFileSync(
    path.join(projectPath, ".env"),
    `VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_TITLE=React业务模板
VITE_APP_ENV=development`
  );

  // 5. TS 项目专属配置（解决类型和路径别名问题）
  if (language === "ts") {
    const tsconfigPath = path.join(projectPath, "tsconfig.json");
    if (fs.existsSync(tsconfigPath)) {
      const tsconfig = fs.readJsonSync(tsconfigPath);
      // 配置路径别名和类型检查
      tsconfig.compilerOptions = {
        ...tsconfig.compilerOptions,
        target: reactVersion === "react17" ? "ES2018" : "ES2020",
        lib: ["DOM", "DOM.Iterable", "ESNext"],
        module: "ESNext",
        jsx: "react-jsx",
        skipLibCheck: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        strict: true,
        forceConsistentCasingInFileNames: true,
        moduleResolution: "NodeNext",
        resolveJsonModule: true,
        isolatedModules: true,
        noEmit: true,
        baseUrl: ".",
        paths: {
          "@/*": ["src/*"], // 关键：@ 映射到 src 目录
        },
      };
      // 确保扫描所有业务文件
      tsconfig.include = ["src/**/*", "types/**/*", "vite-env.d.ts"];
      tsconfig.exclude = ["node_modules", "dist"];
      // 写入配置
      fs.writeJsonSync(tsconfigPath, tsconfig, { spaces: 2 });
    }

    // 生成全局类型声明文件（解决 CSS 导入报错）
    const globalDtsCode = `
// CSS 模块类型声明
declare module '*.css' {
  const classes: { [key: string]: string };
  export default classes;
}

// 静态资源类型声明
declare module '*.png' {
  const value: string;
  export default value;
}
declare module '*.jpg' {
  const value: string;
  export default value;
}
declare module '*.svg' {
  const value: string;
  export default value;
}
declare module '*.gif' {
  const value: string;
  export default value;
}

// 环境变量类型声明
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_ENV: 'development' | 'production' | 'test';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// 扩展 Window 接口
declare interface Window {
  __APP_VERSION__: string;
}
`;
    fs.writeFileSync(
      path.join(srcPath, "types", "global.d.ts"),
      globalDtsCode.trim()
    );

    // 生成 Vite TS 类型声明
    const viteEnvDtsCode = `/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_ENV: 'development' | 'production' | 'test';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}`;
    fs.writeFileSync(
      path.join(projectPath, "vite-env.d.ts"),
      viteEnvDtsCode.trim()
    );
  }
}

// ------------------------------
// 业务代码模板（TS/JS）
// ------------------------------

/** Axios 封装（TS） */
function getAxiosTsCode() {
  return `import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { message } from 'antd';

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
});

// 请求拦截器：添加 Token
service.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = \`Bearer \${token}\`;
    }
    return config;
  },
  (error: AxiosError) => {
    message.error('请求参数错误');
    return Promise.reject(error);
  }
);

// 响应拦截器：统一错误处理
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data;
    if (res.code !== 200) {
      message.error(res.message || '操作失败');
      return Promise.reject(res);
    }
    return res;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    switch (status) {
      case 401:
        message.error('登录失效，请重新登录');
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        window.location.href = '/login';
        break;
      case 403:
        message.error('无权限访问');
        break;
      case 404:
        message.error('请求接口不存在');
        break;
      case 500:
        message.error('服务器错误，请稍后重试');
        break;
      default:
        message.error('网络错误');
    }
    return Promise.reject(error);
  }
);

// 封装请求方法（TS 类型提示）
export const request = {
  get: <T = any>(url: string, config?: AxiosRequestConfig) => 
    service.get<T>(url, config),
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    service.post<T>(url, data, config),
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    service.put<T>(url, data, config),
  delete: <T = any>(url: string, config?: AxiosRequestConfig) => 
    service.delete<T>(url, config),
  upload: <T = any>(url: string, data?: FormData, config?: AxiosRequestConfig) => 
    service.post<T>(url, data, { ...config, headers: { 'Content-Type': 'multipart/form-data' } })
};

export default service;`;
}

/** Axios 封装（JS） */
function getAxiosJsCode() {
  return `import axios from 'axios';
import { message } from 'antd';

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
});

// 请求拦截器：添加 Token
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = \`Bearer \${token}\`;
    }
    return config;
  },
  (error) => {
    message.error('请求参数错误');
    return Promise.reject(error);
  }
);

// 响应拦截器：统一错误处理
service.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.code !== 200) {
      message.error(res.message || '操作失败');
      return Promise.reject(res);
    }
    return res;
  },
  (error) => {
    const status = error.response?.status;
    switch (status) {
      case 401:
        message.error('登录失效，请重新登录');
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        window.location.href = '/login';
        break;
      case 403:
        message.error('无权限访问');
        break;
      case 404:
        message.error('请求接口不存在');
        break;
      case 500:
        message.error('服务器错误，请稍后重试');
        break;
      default:
        message.error('网络错误');
    }
    return Promise.reject(error);
  }
);

// 封装请求方法
export const request = {
  get: (url, config) => service.get(url, config),
  post: (url, data, config) => service.post(url, data, config),
  put: (url, data, config) => service.put(url, data, config),
  delete: (url, config) => service.delete(url, config),
  upload: (url, data, config) => 
    service.post(url, data, { ...config, headers: { 'Content-Type': 'multipart/form-data' } })
};

export default service;`;
}

/** Redux Store 配置（TS） */
function getStoreTsCode(reactVersion) {
  return `import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/user';

// 创建 Redux Store
const store = configureStore({
  reducer: {
    user: userReducer
  },
  middleware: (getDefaultMiddleware) => 
    getDefaultMiddleware({
      serializableCheck: false // 允许存储非序列化数据
    }),
  devTools: import.meta.env.MODE !== 'production' // 开发环境启用 DevTools
});

// 导出 TS 全局类型
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;`;
}

/** Redux Store 配置（JS） */
function getStoreJsCode(reactVersion) {
  return `import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/user';

// 创建 Redux Store
const store = configureStore({
  reducer: {
    user: userReducer
  },
  middleware: (getDefaultMiddleware) => 
    getDefaultMiddleware({
      serializableCheck: false // 允许存储非序列化数据
    }),
  devTools: import.meta.env.MODE !== 'production' // 开发环境启用 DevTools
});

export default store;`;
}

/** User Slice（TS） */
function getUserSliceTsCode() {
  return `import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { request } from '@/api/request';

// 用户信息类型
export interface UserInfo {
  id: string;
  name: string;
  username: string;
  avatar: string;
  roles: string[];
}

// 状态类型
export interface UserState {
  info: UserInfo | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// 初始状态
const initialState: UserState = {
  info: JSON.parse(localStorage.getItem('userInfo') || 'null'),
  token: localStorage.getItem('token'),
  loading: false,
  error: null
};

// 异步登录
export const login = createAsyncThunk(
  'user/login',
  async (params: { username: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await request.post('/system/login', params);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userInfo', JSON.stringify(res.data.user));
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || '登录失败');
    }
  }
);

// 退出登录
export const logout = createAsyncThunk(
  'user/logout',
  async (_, { rejectWithValue }) => {
    try {
      await request.post('/system/logout');
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      return null;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || '退出登录失败');
    }
  }
);

// 获取用户信息
export const fetchUserInfo = createAsyncThunk(
  'user/fetchUserInfo',
  async (_, { rejectWithValue }) => {
    try {
      const res = await request.get('/system/user/info');
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      return res.data;
    } catch (err: any) {
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      return rejectWithValue(err.response?.data?.message || '获取用户信息失败');
    }
  }
);

// 创建 Slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // 登录
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.info = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // 退出登录
      .addCase(logout.fulfilled, (state) => {
        state.info = null;
        state.token = null;
      })
      // 获取用户信息
      .addCase(fetchUserInfo.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.info = action.payload;
      })
      .addCase(fetchUserInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.token = null;
        state.info = null;
      });
  }
});

// 导出同步 Action
export const { clearError } = userSlice.actions;

// 导出 Reducer
export default userSlice.reducer;`;
}

/** User Slice（JS） */
function getUserSliceJsCode() {
  return `import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { request } from '@/api/request';

// 初始状态
const initialState = {
  info: JSON.parse(localStorage.getItem('userInfo') || 'null'),
  token: localStorage.getItem('token'),
  loading: false,
  error: null
};

// 异步登录
export const login = createAsyncThunk(
  'user/login',
  async (params, { rejectWithValue }) => {
    try {
      const res = await request.post('/system/login', params);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userInfo', JSON.stringify(res.data.user));
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || '登录失败');
    }
  }
);

// 退出登录
export const logout = createAsyncThunk(
  'user/logout',
  async (_, { rejectWithValue }) => {
    try {
      await request.post('/system/logout');
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      return null;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || '退出登录失败');
    }
  }
);

// 获取用户信息
export const fetchUserInfo = createAsyncThunk(
  'user/fetchUserInfo',
  async (_, { rejectWithValue }) => {
    try {
      const res = await request.get('/system/user/info');
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      return res.data;
    } catch (err) {
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      return rejectWithValue(err.response?.data?.message || '获取用户信息失败');
    }
  }
);

// 创建 Slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // 登录
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.info = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 退出登录
      .addCase(logout.fulfilled, (state) => {
        state.info = null;
        state.token = null;
      })
      // 获取用户信息
      .addCase(fetchUserInfo.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.info = action.payload;
      })
      .addCase(fetchUserInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.token = null;
        state.info = null;
      });
  }
});

// 导出同步 Action
export const { clearError } = userSlice.actions;

// 导出 Reducer
export default userSlice.reducer;`;
}

/** 路由配置（TS） */
function getRouterTsCode(reactVersion) {
  const isReact17 = reactVersion === "react17";
  return `import { ${
    isReact17
      ? "BrowserRouter as Router, Route, Switch"
      : "createBrowserRouter, RouterProvider, RouteObject"
  } } from 'react-router-dom';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import User from '@/pages/User';
import NotFound from '@/pages/NotFound';
import { PrivateRouteForReact17, PrivateRouteForReact18 } from '@/components/PrivateRoute';

// 选择路由守卫版本
const PrivateRoute = ${
    isReact17 ? "PrivateRouteForReact17" : "PrivateRouteForReact18"
  };

// 路由配置
${
  isReact17
    ? `
const routes = (
  <Router>
    <Switch>
      <Route path="/login" component={Login} />
      <PrivateRoute path="/" component={Layout}>
        <Route exact path="/" component={Home} />
        <Route path="/user" component={User} />
      </PrivateRoute>
      <Route component={NotFound} />
    </Switch>
  </Router>
);`
    : `
const router: RouteObject[] = [
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/',
    element: <PrivateRoute element={<Layout />} />,
    children: [
      { path: '', element: <Home /> },
      { path: 'user', element: <User /> }
    ]
  },
  {
    path: '*',
    element: <NotFound />
  }
];

const routes = <RouterProvider router={createBrowserRouter(router)} />;`
}

export default routes;`;
}

/** 路由配置（JS） */
function getRouterJsCode(reactVersion) {
  const isReact17 = reactVersion === "react17";
  return `import { ${
    isReact17
      ? "BrowserRouter as Router, Route, Switch"
      : "createBrowserRouter, RouterProvider"
  } } from 'react-router-dom';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import User from '@/pages/User';
import NotFound from '@/pages/NotFound';
import { PrivateRouteForReact17, PrivateRouteForReact18 } from '@/components/PrivateRoute';

// 选择路由守卫版本
const PrivateRoute = ${
    isReact17 ? "PrivateRouteForReact17" : "PrivateRouteForReact18"
  };

// 路由配置
${
  isReact17
    ? `
const routes = (
  <Router>
    <Switch>
      <Route path="/login" component={Login} />
      <PrivateRoute path="/" component={Layout}>
        <Route exact path="/" component={Home} />
        <Route path="/user" component={User} />
      </PrivateRoute>
      <Route component={NotFound} />
    </Switch>
  </Router>
);`
    : `
const router = [
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/',
    element: <PrivateRoute element={<Layout />} />,
    children: [
      { path: '', element: <Home /> },
      { path: 'user', element: <User /> }
    ]
  },
  {
    path: '*',
    element: <NotFound />
  }
];

const routes = <RouterProvider router={createBrowserRouter(router)} />;`
}

export default routes;`;
}

/** 入口文件（TSX） */
function getMainTsCode(reactVersion, needAntd) {
  const isReact18Plus =
    reactVersion === "react18" || reactVersion === "react19";
  return `import React ${isReact18Plus ? ", { createRoot }" : ""} from 'react';
import ReactDOM ${isReact18Plus ? "" : ".default"} from 'react-dom';
import { Provider } from 'react-redux';
import store from '@/store';
import routes from '@/routes';
${needAntd ? "import 'antd/dist/reset.css';" : ""}
import '@/styles/global.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Could not find root element');

${
  isReact18Plus
    ? `
// React 18+ 渲染方式
const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      {routes}
    </Provider>
  </React.StrictMode>
);`
    : `
// React 17 渲染方式
ReactDOM.render(
  <React.StrictMode>
    <Provider store={store}>
      {routes}
    </Provider>
  </React.StrictMode>,
  rootElement
);`
}`;
}

/** 入口文件（JSX） */
function getMainJsCode(reactVersion, needAntd) {
  const isReact18Plus =
    reactVersion === "react18" || reactVersion === "react19";
  return `import React ${isReact18Plus ? ", { createRoot }" : ""} from 'react';
import ReactDOM ${isReact18Plus ? "" : ".default"} from 'react-dom';
import { Provider } from 'react-redux';
import store from '@/store';
import routes from '@/routes';
${needAntd ? "import 'antd/dist/reset.css';" : ""}
import '@/styles/global.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Could not find root element');

${
  isReact18Plus
    ? `
// React 18+ 渲染方式
const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      {routes}
    </Provider>
  </React.StrictMode>
);`
    : `
// React 17 渲染方式
ReactDOM.render(
  <React.StrictMode>
    <Provider store={store}>
      {routes}
    </Provider>
  </React.StrictMode>,
  rootElement
);`
}`;
}

/** App 组件（TSX） */
function getAppTsCode(needAntd) {
  return `import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { fetchUserInfo } from '@/store/slices/user';
import routes from '@/routes';

const App: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { token } = useSelector((state: RootState) => state.user);

  // 有 Token 时自动获取用户信息
  useEffect(() => {
    if (token) {
      dispatch(fetchUserInfo());
    }
  }, [token, dispatch]);

  return <>{routes}</>;
};

export default App;`;
}

/** App 组件（JSX） */
function getAppJsCode(needAntd) {
  return `import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserInfo } from '@/store/slices/user';
import routes from '@/routes';

const App = () => {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.user);

  // 有 Token 时自动获取用户信息
  useEffect(() => {
    if (token) {
      dispatch(fetchUserInfo());
    }
  }, [token, dispatch]);

  return <>{routes}</>;
};

export default App;`;
}

/** 工具函数（TS）- 修复函数类型不匹配 */
function getUtilsTsCode() {
  return `import { format, parseISO, isDate } from 'date-fns';
import _ from 'lodash';

/**
 * 日期格式化
 * @param date 日期（ISO字符串/Date对象/时间戳）
 * @param formatStr 格式（默认：YYYY-MM-DD HH:mm:ss）
 */
export const formatDate = (
  date: string | Date | number,
  formatStr: string = 'yyyy-MM-dd HH:mm:ss'
): string => {
  try {
    let targetDate: Date;
    if (typeof date === 'number') {
      targetDate = new Date(date);
    } else if (typeof date === 'string') {
      targetDate = date.includes('T') ? parseISO(date) : new Date(date);
    } else if (isDate(date)) {
      targetDate = date;
    } else {
      return '';
    }
    return format(targetDate, formatStr);
  } catch (err) {
    console.error('日期格式化失败：', err);
    return '';
  }
};

/**
 * 防抖函数（修复 TS 类型不匹配）
 * @param func 目标函数
 * @param wait 等待时间（ms，默认300）
 */
export const debounce = <T extends (...args: any[]) => any>(func: T, wait: number = 300): T => {
  return _.debounce(func, wait) as unknown as T;
};

/**
 * 节流函数（修复 TS 类型不匹配）
 * @param func 目标函数
 * @param wait 等待时间（ms，默认500）
 */
export const throttle = <T extends (...args: any[]) => any>(func: T, wait: number = 500): T => {
  return _.throttle(func, wait) as unknown as T;
};

/**
 * 深拷贝（基于 lodash）
 * @param obj 要拷贝的对象
 */
export const deepClone = <T = any>(obj: T): T => {
  return _.cloneDeep(obj);
};

/**
 * 手机号验证
 * @param phone 手机号
 */
export const isPhoneValid = (phone: string): Promise<void> => {
  const reg = /^1[3-9]\\d{9}$/;
  if (!reg.test(phone)) {
    return Promise.reject(new Error('手机号格式不正确'));
  }
  return Promise.resolve();
};

/**
 * 邮箱验证
 * @param email 邮箱
 */
export const isEmailValid = (email: string): boolean => {
  const reg = /^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/;
  return reg.test(email);
};`;
}

/** 工具函数（JS） */
function getUtilsJsCode() {
  return `import { format, parseISO, isDate } from 'date-fns';
import _ from 'lodash';

/**
 * 日期格式化
 * @param date 日期（ISO字符串/Date对象/时间戳）
 * @param formatStr 格式（默认：YYYY-MM-DD HH:mm:ss）
 */
export const formatDate = (date, formatStr = 'yyyy-MM-dd HH:mm:ss') => {
  try {
    let targetDate;
    if (typeof date === 'number') {
      targetDate = new Date(date);
    } else if (typeof date === 'string') {
      targetDate = date.includes('T') ? parseISO(date) : new Date(date);
    } else if (isDate(date)) {
      targetDate = date;
    } else {
      return '';
    }
    return format(targetDate, formatStr);
  } catch (err) {
    console.error('日期格式化失败：', err);
    return '';
  }
};

/**
 * 防抖函数
 * @param func 目标函数
 * @param wait 等待时间（ms，默认300）
 */
export const debounce = (func, wait = 300) => {
  return _.debounce(func, wait);
};

/**
 * 节流函数
 * @param func 目标函数
 * @param wait 等待时间（ms，默认500）
 */
export const throttle = (func, wait = 500) => {
  return _.throttle(func, wait);
};

/**
 * 深拷贝（基于 lodash）
 * @param obj 要拷贝的对象
 */
export const deepClone = (obj) => {
  return _.cloneDeep(obj);
};

/**
 * 手机号验证
 * @param phone 手机号
 */
export const isPhoneValid = (phone) => {
  const reg = /^1[3-9]\\d{9}$/;
  if (!reg.test(phone)) {
    return Promise.reject(new Error('手机号格式不正确'));
  }
  return Promise.resolve();
};

/**
 * 邮箱验证
 * @param email 邮箱
 */
export const isEmailValid = (email) => {
  const reg = /^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/;
  return reg.test(email);
};`;
}
