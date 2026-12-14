---
title: "15 分钟零痛部署：Mac、Windows 与云主机一键跑通 OpenClaw"
description: "零代码基础也能一次跑通！按 Mac、Windows（WSL2）与 7×24 云主机三条路线，手把手演示 OpenClaw 安装、初始化引导、Gateway 启动与首条自检验收。"
displayed_sidebar: ai-bot-agentsSidebar
sidebar_position: 2
---

# 15 分钟零痛部署：Mac、Windows 与云主机一键跑通 OpenClaw

很多零基础朋友看到终端黑框就心里发怵，总觉得装一个开源项目一定会卡在“缺这个依赖、报那个权限错、折腾半天打不开”。

放心，2026 年的 OpenClaw 早就把安装体验打磨得极其顺滑——**核心本质就是装好 Node.js 运行底座 + 一条官方安装命令 + 一次交互式问答向导**。只要你不跳步、按自己的电脑类型选对路线，15 分钟内一定能看到你的第一只龙虾在控制台向你打招呼。

## 先选对栖息地：三条部署路线 10 秒对比

别急着敲命令，先决定把你的第一只龙虾安家在哪里：

| 部署路线 | 所需设备与成本 | 7×24 不断线能力 | 最适合谁 | 推荐阶段 |
| --- | --- | --- | --- | --- |
| **路线 A：Mac 本地部署** | 现有 MacBook / Mac mini，0 硬件费 | 仅开机联网时在线（Mac mini 常开可 7×24） | Mac 办公族、想直接让 Bot 整理本机文件的玩家 | **新手首日试玩最省心** |
| **路线 B：Windows（WSL2）部署** | 现有 Win10/Win11 电脑，0 硬件费 | 仅开机联网时在线 | Windows 职场人（强烈建议走 WSL2，避开 90% 路径兼容坑） | Windows 本机首选 |
| **路线 C：轻量云主机部署（Ubuntu）** | 2 核 4G 云主机，约 30~50 元/月 | **真正 7×24 永不关机**，手机关机它也在干活 | 想跑早 8 点定时日报、随时在飞书/企微派活的主力玩家 | **正式养 Bot 终极推荐** |

## 路线 A：macOS 15 分钟一键跑通（4 步搞定）

打开 Mac 的「终端（Terminal）」，依次复制执行下面 4 步（建议提前在 [接入与配置指南](/docs/integration/intro/) 准备好你的 HackStart API Key）：

### 第 1 步：确认 Node.js 版本（需要 22 及以上）
```bash
node -v
```
如果提示未安装或版本号低于 `v22`，先用 Homebrew 安装（或直接去 Node.js 官网下载最新 LTS 安装包双击装好）：
```bash
brew install node@22
```

### 第 2 步：一键安装 OpenClaw 主程序
```bash
curl -fsSL https://openclaw.ai/install.sh | bash
# 若你习惯使用 npm 全局安装，也可用：
# npm install -g openclaw@latest
```
装完后运行 `openclaw --version`，只要屏幕上跳出版本号，说明主程序已经稳稳落地。

### 第 3 步：跑一遍交互式入职向导（最关键的一步）
```bash
openclaw onboard --install-daemon
```
向导会用菜单问你 4 个问题，新手全部照下面推荐项选，一路回车就行：
1. **运行模式**：选 `QuickStart`（快速起步）；
2. **模型 Provider**：先选 `OpenAI Compatible / Custom`（自定义兼容接口，下一章我们详细配好 HackStart API 多模型路由）；
3. **工作区路径**：保持默认 `~/.openclaw/workspace` 即可（记忆文件 `SOUL.md`、`MEMORY.md` 都在这里）；
4. **后台守护进程（Daemon）**：选 `Yes`，让 Gateway 开机自动静默守护。

### 第 4 步：一键健康体检并打开控制台
```bash
openclaw doctor
openclaw dashboard
```
看到控制台页面在浏览器里自动亮起（通常地址是本机回环地址 `http://127.0.0.1:18789`），就宣告部署大功告成！

## 路线 B：Windows 零坑指南（为什么一定要用 WSL2？）

Windows 用户最容易踩的坑，就是直接在旧版 CMD 里折腾，结果遇到中文空格路径、权限脚本拦截和后台进程异常退出。**记住一条捷径：在 Windows 里用内置的 WSL2（Ubuntu 子系统）跑 OpenClaw，体验和 Mac/Linux 完全一致，零兼容报错。**

1. 右键开始菜单打开「终端（管理员）」，输入 `wsl --install` 并回车，装完按提示重启电脑；
2. 重启后打开「Ubuntu」终端，设置好用户名和密码；
3. 接下来**100% 照抄上面 macOS 的第 1~4 步命令**即可一次跑通！

## 路线 C：轻量云主机 7×24 常驻部署（手机合盖也照干）

当你决定让 OpenClaw 每天早 8 点定时发日报、24 小时在线守候飞书/企微群，买一台最基础的 **Ubuntu 22.04 / 24.04（2 核 4G 内存）** 云主机即可。

```bash
# 1. SSH 登录你的云主机后，先更新系统并装好 Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. 安装 OpenClaw 并初始化后台常驻服务
curl -fsSL https://openclaw.ai/install.sh | bash
openclaw onboard --install-daemon

# 3. 确认网关服务处于运行状态
openclaw gateway status
```

> **安全死命令（云主机必看）**：千万不要把 OpenClaw 的后台管理端口（如 `18789`）直接对公网裸奔开放！云主机防火墙只放行必要入口，管理控制台一律通过 **SSH 本地端口转发**安全访问：在你自己电脑终端执行 `ssh -N -L 18789:127.0.0.1:18789 root@你的服务器IP`，然后在本地浏览器打开 `http://127.0.0.1:18789`，既方便又防黑客扫描。

## 首日上线验收卡：发给刚出生的龙虾第一条测试任务

打开 OpenClaw 的 Web Dashboard 对话框，先把上一章写好的 `SOUL.md` 放进 `~/.openclaw/workspace/SOUL.md`，再发出下面这张**首日入职验收卡**：

```text
你好，这是你的首次上线自检，请严格按以下 4 点汇报（先不要改动任何文件）：
1. 确认你已成功读取工作区里的 SOUL.md，用 1 句话复述你必须遵守的最高安全红线；
2. 告诉我当前工作区的绝对路径，以及里面已经存在哪些记忆文件；
3. 检查当前系统时间和时区是否正确（确认是否为北京时间 Asia/Shanghai）；
4. 用“结论先行 + 3 条清单”的格式，向我确认你已就绪，并列出你接下来最需要我补充的 3 项个人背景信息（用于写入 USER.md）。
```

只要它清晰答出这 4 点、时区准确、风格完全贴合你的 `SOUL.md`，你的第一只 7×24 数字员工就正式“上户口”了！

## 部署高频翻车与 1 分钟急救表

| 常见翻车现象 | 背后真实原因 | 1 分钟急救做法 |
| --- | --- | --- |
| **执行 `openclaw` 提示 `command not found`** | 刚装完环境变量还没刷新到当前终端窗口 | 关闭终端重新打开一个新窗口，或执行 `source ~/.zshrc`（Linux/WSL 执行 `source ~/.bashrc`）。 |
| **安装过程卡在下载或报错超时** | 本地网络直连海外脚本源波动 | 先检查网络代理设置，或改用 `npm install -g openclaw@latest` 并确认 Node 版本已升级到 22 及以上。 |
| **向导跑完但控制台打不开，报端口无法访问** | Gateway 服务没启动，或旧进程占用了默认端口 | 终端运行 `openclaw gateway restart` 并执行 `openclaw doctor` 查看具体红色报错行。 |
| **定时日报总在半夜发，晚了或早了 8 个小时** | 云主机默认使用 UTC 国际标准时间，而非北京时间 | 在云主机终端执行 `sudo timedatectl set-timezone Asia/Shanghai` 后重启 Gateway，立刻校准。 |

## 本章实操清单

- [ ] 选定你的部署路线（Mac / Windows WSL2 / 轻量云主机），完成 Node.js 22+ 与 OpenClaw 安装。
- [ ] 跑完 `openclaw onboard --install-daemon` 与 `openclaw doctor`，确认无红色报错项。
- [ ] 把你专属的 `SOUL.md` 放进 `~/.openclaw/workspace/` 目录，并在控制台跑通上面的“首日上线验收卡”。
- [ ] 如果是云主机部署，确认已校准 `Asia/Shanghai` 时区且管理端口未对公网裸奔开放。
