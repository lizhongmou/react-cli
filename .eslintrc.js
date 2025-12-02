module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'react-app', // 关键：使用 react-app 预设，与 React Scripts 兼容
    'react-app/jest',
    'plugin:prettier/recommended', // 集成 Prettier
    'plugin:react/recommended', // 新增：支持 React JSX 语法校验
    'plugin:react-hooks/recommended', // 新增：Hooks 规则校验
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  plugins: ['react', '@typescript-eslint', 'react-hooks', '@typescript-eslint', 'prettier'],
  rules: {
    // 关闭不必要的规则，避免干扰
    '@typescript-eslint/no-explicit-any': 'off',
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',
    'prettier/prettier': 'error', // Prettier 错误视为 ESLint 错误
    '@typescript-eslint/no-explicit-any': 'error', // 禁止使用 any
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-unused-vars': [1, { argsIgnorePattern: '^_' }], // 忽略下划线开头的未使用变量
    'react-hooks/exhaustive-deps': 'error', // 强制 Hooks 依赖完整
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    // 'no-console': process.env.REACT_APP_ENV === 'production' ? 2 : 1,
    'react/jsx-no-undef': 'error', // 禁止未定义的 JSX 元素
  },
  settings: {
    react: {
      version: 'detect', // 自动检测 React 版本
    },
  },
  overrides: [
    {
      files: ['*.js', '*.jsx'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/no-unused-vars': 'off',
      },
    },
  ],
};
