---
sidebar_position: 1
title: 15 分钟配齐 AI Agent 系统权限与 10 大必装基础软件
description: 零代码完成 macOS/Windows 最小系统权限配置，用 AI 先做只读体检再分批装齐 10 大基础工具，通过真实文档转换压测并输出本机环境体检报告。
---

# 15 分钟配齐 AI Agent 系统权限与 10 大必装基础软件

这是一个面向完全没有编程经验、刚装好 Codex 或 Antigravity 却一运行就卡在“缺少依赖”“没有权限”“命令找不到”的职场新人的实战 Workshop。很多人买完 AI 工具后折腾一整晚都跑不通第一个自动化任务，根源不是不会写代码，而是电脑底座没配齐、系统权限又给得太宽或太紧。本次 45 分钟实战全程零手敲复杂命令，你会跑通“划定独立沙盒与最小系统权限 → AI 只读体检并引导安装 10 大基础软件 → 真实文档转换压测 → 生成本机环境体检报告”的完整闭环，一次打好全套办公自动化的地基。

## Workshop 参数

| 参数 | 内容 |
| --- | --- |
| 难度 | 入门，1 / 5 |
| 预计操作时间 | 45 分钟 |
| 最终成果 | 隔离沙盒目录、10 大基础软件就绪清单、格式转换验证产物与《本机环境体检报告》 |
| 需要准备 | 一台日常使用的 macOS 或 Windows 电脑、稳定的网络连接（本文提供开箱即用的脱敏测试文档） |
| 推荐工具 | Codex / Google Antigravity（或 Claude Code）+ 系统自带终端（macOS 终端 / Windows PowerShell） |

配环境最稳的秘诀不是自己去网上东拼西凑复制未知脚本，而是**先立好最小权限沙盒，再让 AI 只读扫描缺口、出安装清单经你批准后逐项装齐，最后拿真实文件转换验真**。

## 工作流一览

```mermaid
flowchart LR
    A["1. 建沙盒并配最小系统权限"] --> B["2. AI 只读扫描现有环境缺口"]
    B --> C["3. 审批清单并装齐 10 大软件"]
    C --> D["4. 跑通真实文件格式转换验真"]
    D --> E["5. 输出体检报告并打卡提交"]
```

## 你要完成的事情

1. 在电脑新建独立练习目录 `AI_Workspace/env-test`，按系统指引配置最小必要的文件夹与安全权限。
2. 让 AI 先执行只读体检，摸清本机已装和缺失的软件，严禁未经确认直接修改系统全局配置。
3. 审核安装清单后，在 AI 引导下分批装齐 Homebrew/Winget、Node.js、Python/uv、Git、FFmpeg、LibreOffice、Pandoc、Poppler 与 Playwright。
4. 用下文脱敏示例文件跑通“Markdown → Word → PDF → 高清图片”真实转换链路，验证工具真的能干活。
5. 生成脱敏版《本机环境体检报告》，核对无任何敏感路径或密钥泄露后提交打卡。

进入 [01 划定工作沙盒与最小系统权限](#01-permissions-sandbox) 开始。


<a id="01-permissions-sandbox"></a>

## 01 划定工作沙盒与最小系统权限

动手前请先建立第一条安全红线：**不要把 AI Agent 直接放进你的真实“桌面”“文稿”“财务资料”或 C 盘根目录**。先在用户主目录新建专属沙盒 `AI_Workspace/env-test`（macOS 如 `~/AI_Workspace/env-test`，Windows 如 `D:\AI_Workspace\env-test`），并按操作系统核对最小权限：

| 权限项 | macOS 推荐配置 | Windows 推荐配置 | 安全红线 |
| --- | --- | --- | --- |
| 工作区沙盒 | 仅在 Agent 中授权打开 `~/AI_Workspace` | 仅在 Agent 中授权打开 `D:\AI_Workspace` | 严禁直接授权整个用户目录或网盘根目录 |
| 文件与磁盘访问 | 系统设置 → 隐私与安全性 → 文件与文件夹，按需勾选沙盒 | 保持普通用户权限，不以“管理员身份”常驻运行 Agent | 非必要不开“完全磁盘访问权限” |
| 桌面与截图权限 | 仅在做浏览器/桌面自动化时开启“辅助功能”与“屏幕录制” | 保持 UAC 弹窗默认开启，每次安装软件人工点确认 | 严禁关闭系统防火墙或杀毒保护 |
| 脚本执行策略 | 终端默认允许当前用户执行已装 CLI，无需关掉 SIP | 仅对当前用户设 `RemoteSigned` 执行策略，不改本机全局策略 | 严禁直接复制执行来源不明的一键安装脚本 |

接着在 `env-test` 目录新建一份开箱即用的脱敏测试文稿 `demo_brief.md`（也可直接让 AI 在沙盒内自动创建）：

```text
# 星河示例项目｜环境就绪度测试简报
- 报告编号：ENV-DEMO-202604
- 部门：效率工具测试组（脱敏示例）
- 核心目标：验证本机 AI Agent 能否完成文档互转、PDF 渲染、音视频处理与网页自检。

## 关键指标样例
| 指标项 | 目标值 | 当前状态 |
| --- | --- | --- |
| 文档格式转换耗时 | 小于 10 秒 | 待实测 |
| PDF 转图片清晰度 | 150 DPI 以上 | 待实测 |
| 敏感信息泄露数 | 0 条 | 严格守恒 |
```

### 给 AI 的只读环境初检任务卡

```text
请作为我的零基础装机向导，当前只允许执行【只读检查】，严禁安装软件、修改环境变量或改动沙盒以外的任何文件：
1. 识别我的操作系统类型、芯片架构与当前工作目录，确认我们位于独立沙盒 env-test 内；
2. 逐项检查以下 10 款基础软件是否已安装及版本号：
   Homebrew（macOS）或 Winget（Windows）、Git、Node.js（含 npx）、Python 3、uv、FFmpeg、LibreOffice、Pandoc、Poppler（pdftoppm）、Playwright；
3. 输出一张《本机环境初检对照表》（软件名｜当前状态｜版本号｜缺失影响），并把缺失项按“先底座、后办公引擎”排好安装顺序，等我回复“同意安装清单”后再进入下一步。
```

### 通过标准

- 已建立独立沙盒目录并核对过最小系统权限，未关闭任何系统安全防线。
- AI 只读扫描出了 10 款软件的真实状态，且未在未经允许前擅自执行安装命令。


<a id="02-guided-install"></a>

## 02 分批引导安装 10 大必装基础软件

这 10 款软件是绝大多数 AI 办公 Skill、PDF 验收、音视频切片与浏览器自动化的底层引擎。确认初检表后，按“底座层 → 文档媒体层 → 浏览器层”分 3 批安装，每批装完立刻验证版本号，避免一口气全装出报错难以定位：

| 序号 | 软件名称 | 日常办公核心用途 | 建议安装方式（由 AI 引导） | 一句验真命令 |
| --- | --- | --- | --- | --- |
| 1 | Homebrew / Winget | 一键装卸各类工具的官方软件管家 | macOS 装 Homebrew；Windows 确认自带 Winget | `brew --version` 或 `winget --version` |
| 2 | Git | 拉取 GitHub 开源 Skill、保存版本与一键回滚 | 通过包管理器安装官方版 | `git --version` |
| 3 | Node.js（LTS） | 运行绝大多数 MCP 插件与前端预览工具 | 安装长期支持版（含 `npm` / `npx`） | `node -v` |
| 4 | Python 3 | 运行 Excel 清洗、发票核对与数据脚本 | 安装主流 3.11+ 稳定版 | `python3 --version` |
| 5 | uv | 新一代极速 Python 依赖管家，告别环境冲突 | 官方独立安装或包管理器安装 | `uv --version` |
| 6 | FFmpeg | 音视频提取字幕、裁剪切片与转码核心引擎 | `brew install ffmpeg` / `winget install Gyan.FFmpeg` | `ffmpeg -version` |
| 7 | LibreOffice | 无界面批量把 Word / PPT / Excel 转为 PDF | 安装稳定版并验证 `soffice` 命令可用 | `soffice --version` |
| 8 | Pandoc | Markdown、Word、HTML 格式无损互转 | 通过包管理器安装 | `pandoc --version` |
| 9 | Poppler | 把 PDF 拆页转高清图片（`pdftoppm`）供 AI 视觉检查 | `brew install poppler` / Windows 配 Poppler 路径 | `pdftoppm -v` |
| 10 | Playwright | 自动化操控浏览器打开网页、填表与截图验收 | `npx playwright --version` 并安装 Chromium 内核 | `npx playwright --version` |

### 给 AI 的分批引导安装任务卡

```text
我已确认初检表，同意按【只装缺失项、分 3 批、每批汇报】的方式补齐基础软件：
1. 第 1 批（核心底座）：包管理器（Homebrew/Winget）、Git、Node.js、Python 3、uv；
2. 第 2 批（文档与音视频引擎）：FFmpeg、LibreOffice、Pandoc、Poppler；
3. 第 3 批（浏览器引擎）：Playwright 及其 Chromium 内核。
硬性规则：
- 仅使用官方源或可信包管理器安装，严禁运行来历不明的第三方一键脚本；
- 若某一步需要我输入开机密码或点选系统弹窗，请先停下来用大白话说明这一步在干什么；
- 如遇网络超时或路径未生效（PATH 未刷新），给出一步到位的排错说明并复测版本号。
```

### 通过标准

- 10 大基础软件均已就绪（或受限于公司电脑权限的个别项已明确标注替代方案与状态）。
- 新开一个终端窗口复测关键命令仍能识别，不会出现“关掉窗口命令就失效”的 PATH 假象。


<a id="03-conversion-audit"></a>

## 03 真实文档转换压测与生成体检报告

版本号能打印出来不代表真的能干活！很多新手装完 LibreOffice 或 Poppler 后，真正转中文文档时才发现缺少中文字体、中文变方块，或者 Playwright 没装浏览器内核。请用下面 **5 项真实链路压测**验真：

| 验真环节 | 常见翻车表现 | 人工防错核验动作 |
| --- | --- | --- |
| Markdown 转 Word | Pandoc 报错或表格错位 | 检查生成的 `demo_brief.docx` 能否正常双击打开且表格完整 |
| Word 转 PDF | LibreOffice 找不到 `soffice` 或中文乱码变口口 | 打开 `demo_brief.pdf`，确认中文标题与表格边框清晰无乱码 |
| PDF 转 PNG 图片 | Poppler 报错或图片分辨率模糊 | 打开生成的 `demo_brief-1.png`，肉眼检查字迹锐利可读 |
| 音视频与浏览器冒烟 | FFmpeg 无响应或 Playwright 缺 Chromium | 验证 `ffmpeg -version` 正常返回，Playwright 可对本地 HTML 完成 1 张截图 |
| 体检报告脱敏 | 报告里意外带入真实用户名、内网 IP 或环境变量密钥 | 全文检索并替换为 `USER_HOME` 等脱敏占位符后再保存 |

### 给 AI 的实测压测与体检报告任务卡

```text
请仅在沙盒目录 env-test 内执行真实工具链路验收，严禁读取或修改沙盒外的任何文件：
1. 若目录内尚无 demo_brief.md，请先按上方脱敏示例创建；
2. 依次执行真实转换：用 Pandoc 将 demo_brief.md 转为 demo_brief.docx；用 LibreOffice 将其转为 demo_brief.pdf；用 Poppler（pdftoppm -png -r 150）将 PDF 第 1 页转为高清 PNG 图片；
3. 对 FFmpeg 与 Playwright 做轻量只读冒烟测试（不访问任何需要登录的外部网站）；
4. 汇总结果生成《本机环境体检报告.md》，包含：系统概况（脱敏用户名）、10 款软件版本号与状态表、真实转换产物清单与耗时、未通过项及修复建议。
```

### 通过标准

- 在 `env-test` 目录亲眼看到并成功打开 `demo_brief.docx`、`demo_brief.pdf` 与 `demo_brief-1.png`，中文显示完全正常。
- 已生成脱敏的《本机环境体检报告.md》，报告中无真实密钥、Cookie、公司内网地址或多余环境变量。


<a id="04-review"></a>

## 04 验收与提交打卡

确认满足以下全部检查项后即可提交打卡：

- [ ] 已建立独立的 `AI_Workspace` 沙盒目录，并按最小权限原则配置了系统访问权限。
- [ ] 已先执行只读扫描再分批装齐 10 大基础软件，且新开终端复测版本号全部生效。
- [ ] 已跑通 `Markdown → Word → PDF → PNG` 真实文档转换链路，并肉眼确认中文无乱码。
- [ ] 已生成脱敏版《本机环境体检报告.md》，截图中无真实用户名、密码、API Key 或私密路径。

### 最终交付模板

```md
### AI Agent 环境配置与体检交付记录
- 电脑系统与使用的 AI 工具（如 macOS 15 + Codex / Windows 11 + Antigravity）：
- 沙盒工作目录路径（已脱敏）与最小权限核对情况：
- 10 大基础软件安装进度（已就绪数量 / 卡点或跳过项说明）：

### 真实转换链路与排错记录
- Pandoc → LibreOffice → Poppler 实测结果与中文显示核验：
- 本次安装过程中遇到并解决的 1-2 个真实小坑（如 PATH 刷新、网络镜像或弹窗权限）：

### 复盘
- 本次从零配齐环境的实际耗时：
- 这套底座配齐后，我最想立刻跑通的下一个 AI 自动化场景：
```

提交脱敏后的《本机环境体检报告》截图、沙盒目录生成物（`.docx` / `.pdf` / `.png`）预览截图与复盘记录，即完成本次 Workshop 打卡。
