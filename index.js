#!/usr/bin/env node
// 告诉系统用 node 执行该文件
const { program } = require("commander");
const inquirer = require("inquirer");
const download = require("download-git-repo");
const fs = require("fs-extra");
const path = require("path");
const chalk = require("chalk");
const ora = require("ora");
const logSymbols = require("log-symbols");

// 1. 定义版本和描述
program
  .version(require("./package.json").version, "-v, --version")
  .description("自定义脚手架工具，快速创建项目模板");

// 2. 定义 create 命令（核心命令）
program
  .command("create <project-name>") // create 命令 + 项目名称参数
  .description("创建一个新项目")
  .action(async (projectName) => {
    // 步骤1：询问用户选择模板类型
    const answers = await inquirer.prompt([
      {
        type: "list",
        name: "template",
        message: "请选择项目模板",
        choices: [
          { name: "Vue3 + Vite 模板", value: "vue3-vite" },
          { name: "React + Vite 模板", value: "react-vite" },
          { name: "基础 Node.js 模板", value: "node-base" },
        ],
      },
      {
        type: "confirm",
        name: "installDeps",
        message: "是否自动安装依赖？",
        default: true,
      },
    ]);

    // 步骤2：映射模板到远程仓库（示例用 GitHub 仓库，可替换为你的仓库）
    const templateRepoMap = {
      "vue3-vite":
        "direct:https://github.com/vitejs/vite/tree/main/packages/create-vite/template-vue",
      "react-vite":
        "direct:https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react",
      "node-base": "direct:https://github.com/xxx/your-node-template.git", // 替换为你的模板仓库
    };
    const repo = templateRepoMap[answers.template];

    // 步骤3：创建项目目录并下载模板
    const projectPath = path.resolve(process.cwd(), projectName);
    if (fs.existsSync(projectPath)) {
      console.log(
        logSymbols.error,
        chalk.red(`错误：项目目录 ${projectName} 已存在！`)
      );
      process.exit(1);
    }

    const spinner = ora(
      chalk.blue(`正在下载模板 ${answers.template}...`)
    ).start();
    try {
      // 下载远程模板到项目目录
      await new Promise((resolve, reject) => {
        download(repo, projectPath, { clone: true }, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      spinner.succeed(chalk.green("模板下载完成！"));

      // 步骤4：自动安装依赖
      if (answers.installDeps) {
        spinner.text = chalk.blue("正在安装依赖...");
        spinner.start();
        const { execSync } = require("child_process");
        // 自动检测 npm/pnpm/yarn，优先使用 pnpm
        const pkgManager = fs.existsSync(
          path.resolve(process.cwd(), "pnpm-lock.yaml")
        )
          ? "pnpm"
          : fs.existsSync(path.resolve(process.cwd(), "yarn.lock"))
          ? "yarn"
          : "npm";

        execSync(`${pkgManager} install`, {
          cwd: projectPath,
          stdio: "ignore",
        });
        spinner.succeed(chalk.green(`依赖安装完成（使用 ${pkgManager}）！`));
      }

      // 步骤5：输出成功信息
      console.log("\n" + logSymbols.success, chalk.green("项目创建成功！"));
      console.log("\n下一步操作：");
      console.log(chalk.cyan(`  cd ${projectName}`));
      console.log(
        chalk.cyan(`  ${answers.installDeps ? "" : "pnpm install && "}pnpm dev`)
      );
    } catch (err) {
      spinner.fail(chalk.red("操作失败！"));
      console.error(logSymbols.error, chalk.red(err.message));
      process.exit(1);
    }
  });

// 解析命令行参数
program.parse(process.argv);
