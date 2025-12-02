import path from 'path';

// 直接定义配置对象（Craco 自动解析，无需显式类型）
const config = {
  // Webpack 核心配置（rules 放在正确层级）
  webpack: {
    // 路径别名配置
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
    // Less loader 规则：移到 webpack.module.rules 下（正确层级）
    module: {
      rules: [
        {
          test: /\.less$/,
          use: [
            'style-loader',
            'css-loader',
            {
              loader: 'less-loader',
              options: {
                lessOptions: {
                  javascriptEnabled: true, // 支持 Less 内联 JS
                },
              },
            },
          ],
        },
      ],
    },
  },

  // devServer 配置（只保留合法字段，无多余属性）
  devServer: {
    port: 3000, // 端口（占用则改为 3001/3002 等）
    open: true, // 启动后自动打开浏览器
    proxy: {
      '/api': {
        target: process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: { '^/api': '' },
      },
    },
    historyApiFallback: true, // 解决 React Router 刷新 404 问题
    liveReload: true, // 文件修改后自动刷新
  },
};

export default config;
