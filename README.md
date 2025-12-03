第一版，实现可以访问
1
查看脚手架版本：my-cli -v
本地测试 ：npm link
my-cli -v # 输出版本号，说明链接成功
my-cli create my-test-project # 测试创建项目
npm publish # 自动发布新版本

# 先解除可能存在的错误链接

npm unlink my-cli # 或直接 npm unlink（在项目根目录执行）

which my-cli # Mac/Linux 系统

# 或

where my-cli # Windows 系统（PowerShell）

# 1. 删除旧的 my-cli 命令（Mac/Linux 示例）

rm /usr/local/bin/my-cli

# 2. 重新在项目根目录执行链接

cd /Users/bulusili/my-custom-cli
npm link

# 1. 删除旧的 node_modules 和锁文件（关键，避免缓存）

rm -rf node_modules package-lock.json

# 2. 重新安装依赖（此时会安装上面指定的兼容版本）

npm install

# 第一步：查找 my-cli 的安装路径

which my-cli # Mac/Linux 系统

# 第二步：删除该无效链接

sudo rm -rf /usr/local/bin/my-cli # 需输入电脑密码（Mac 权限要求）
npm link 重新链接
