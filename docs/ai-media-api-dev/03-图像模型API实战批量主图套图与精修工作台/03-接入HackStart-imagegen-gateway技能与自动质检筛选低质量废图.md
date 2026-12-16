---
title: "接入 HackStart imagegen-gateway 技能与自动质检：筛选低质量废图"
description: "手把手用一行提示词在 Codex 中一键安装 HackStart 官方 imagegen-gateway 技能调用 gpt-image-2.5-flare，并搭建多模态视觉自动质检闸门剔除残次废图。"
displayed_sidebar: ai-media-api-devSidebar
sidebar_position: 3
---

# 接入 HackStart imagegen-gateway 技能与自动质检：筛选低质量废图

前两章跑通批量生图后，你很快会遇到两个真实痛点：第一个是**配置门槛**——每次新建一个生图项目，都要重新写一遍 API 鉴权、处理 Python 依赖冲突、反复调测模型名，稍不留神还担心弄漏本机密钥；第二个是**审图疲劳**——一口气生成 60 张配图，里面总夹着 8 到 10 张“人物多了一根手指、文字拼写变形、主体被裁半边、构图发灰糊成一片”的低质量废图，靠肉眼一张张放大排查，眼睛酸得流泪还容易漏网。

今天我们用两招直接彻底终结这两个痛点：**第一招，直接给 Codex 装上 HackStart 官方维护的 `imagegen-gateway` 技能**——一行安装指令自动复用你本机已配好的 HackStart provider、独立创建隔离虚拟环境、零计费自检连通性、默认直连 `gpt-image-2.5-flare` 且绝不回显密钥；**第二招，在批量出图后面挂一道“硬指标 + 多模态视觉模型自动质检筛子”**，让 AI 自己当质检员，把合格图自动放进 `approved/`，只把废图挑出来定向重跑（并死锁最多补跑 1 次防止烧钱）。

## `imagegen-gateway` 接入与视觉自动质检流水线

```mermaid
flowchart LR
    S["安装 HackStart skill（lidongyx/hackstart-skill：skills/imagegen-gateway）"] --> D["零计费体检（setup / doctor --repair，不产生生图费）"]
    D --> G["调用 imagegen-gateway（quick / generate / edit / generate-batch）"]
    G --> Q1["质检关 1：硬指标体检（分辨率、文件体积、黑图白图与模糊度检测）"]
    Q1 --> Q2["质检关 2：多模态视觉大模型打分（查畸形手、错乱文字、商品变形、偏色）"]
    Q2 -->|"总分达标且无致命硬伤"| OK["自动归档进 outputs/images/approved/"]
    Q2 -->|"存在硬伤需返工"| RE["进入 retry_queue.csv，自动微调提示词定向补跑（封顶 1 次）"]
    RE --> Q1
```

## 为什么推荐直接接入 HackStart `imagegen-gateway` 技能？

对比自己从零手搓生图脚本，使用官方维护的 `imagegen-gateway` 技能有 4 项肉眼可见的省心优势：

| 对比维度 | 每次从零让 AI 写生图脚本 | 直接安装 HackStart `imagegen-gateway` 技能 |
| --- | --- | --- |
| **密钥与凭据安全** | 需手工建 `.env` 并反复叮嘱 AI 别打印密钥 | 自动解析本机 Codex 生效的 provider 配置，**全过程无需粘贴 API Key，严禁回显或复制凭据** |
| **运行环境隔离** | 容易和电脑里其他 Python 包版本打架报错 | 自动在技能目录下建私有 `.venv` 并安装兼容 SDK，不污染系统环境 |
| **安装验收是否花钱** | 很多人习惯先画一张图测通不通，每次白花生图费 | `setup` 与 `doctor --repair` 只读模型列表完成零计费验收（确认 `gpt-image-2.5-flare` 可用） |
| **批量与编辑覆盖度** | 单图、改图、批量生图往往要写 3 个不同脚本 | 一套网关原生通吃 `quick`、`generate`、`edit` 与 `generate-batch`，默认直用 `gpt-image-2.5-flare` |

## 分步实操：10 分钟装好官方技能并挂上 AI 自动质检筛子

### 第 1 步：一键安装并零计费验收 `imagegen-gateway` 技能

打开一个全新的 **Codex** 任务，把下面这张精简安装指令卡直接复制发送过去（**注意：全程不要把你自己的任何 API Key 粘贴到对话框里**）：

```text
请使用 Codex 官方的 $skill-installer 安装并配置 GitHub 仓库 lidongyx/hackstart-skill 中的 skill：
- repo: lidongyx/hackstart-skill
- ref: main
- path: skills/imagegen-gateway

要求：
1. 如默认下载遇到 TLS 或证书错误，请使用同一个官方安装器并指定 method=git 重试，不要关闭证书校验。
2. 安装完成后运行该 skill 的 scripts/imagegen_gateway.py setup（如遇环境问题再运行 doctor --repair），直接从我本机已生效的 Codex provider 解析地址与凭据，绝不回显、记录或询问 API Key。
3. 验收标准：doctor=ok、online_check=ok，且可用图片模型中包含默认模型 gpt-image-2.5-flare；整个安装和体检过程严禁调用真实生图接口，确保 0 费用消耗。
4. 完成后只向我报告：安装目录、Python 与 SDK 版本、provider 名称、规范化后的 base URL、可用图片模型，以及是否需要新建 Codex 任务使技能生效。
```

验收通过后，新建一个 Codex 任务，以后你只需要说一句“使用 `$imagegen-gateway` 为我生成一张夏日冰美式微距摄影图”或者调用它的 `generate-batch` 批量出图，底层繁琐配置全部隐身。

### 第 2 步：让 AI 搭建“硬指标 + 多模态视觉自动质检”筛选器

生图跑完后，别再拿人眼一张张筛废图！把下面这张指令卡复制给 Codex 或 Antigravity，造一台自动把关的视觉质检机：

```text
请帮我在 ai-media-factory 项目中开发一套批量图像自动质检与定向补跑脚本 scripts/image_qc_gate.py，并接入 safety_guard.py 的安全与预算锁。

请实现两级漏斗质检与自动分流：
1. 第一级本地零费用硬指标筛查（使用 Pillow/OpenCV）：
   - 自动检测图片是否损坏、文件体积是否过小（小于 50KB 视为异常）、宽高比是否与目标一致、是否存在大面积纯黑/纯白坏图，以及清晰度拉普拉斯方差是否过低（严重模糊）。不通过的直接判废，不浪费视觉模型调用费。
2. 第二级多模态视觉大模型质检：
   - 对通过第一级的图片，调用支持视觉理解的轻量大模型 API（从 .env 读取配置），按统一 JSON 格式对 5 项商业红线打 1~5 分并给出简短中文问题说明：
     （1）主体完整性与结构正常（无畸形手指、无商品轮廓扭曲）；
     （2）无意外乱码文字或假水印；
     （3）构图留白是否符合品牌模板要求；
     （4）光影色彩与商业高级感；
     （5）与原始提示词核心卖点的贴合度。
3. 自动分流与封顶补跑：
   - 5 项均大于等于 4 分且无致命硬伤的图片，自动移入 outputs/images/approved/；
   - 未达标的图片移入 outputs/images/rejected/，同时把失败原因写入 outputs/images/retry_queue.csv，自动生成针对性修正后的提示词建议；
   - 提供 --auto-retry 开关：仅对 retry_queue.csv 调用 $imagegen-gateway 或生图 API 补跑，但严格锁定每张图最多补跑 1 次（超过 1 次标记为需人工介入，绝不陷入死循环烧钱）。
4. 输出一份直观的 outputs/images/qc_report.html，左列放不合格图与 AI 挑出的毛病，右列放合格图画廊；先支持 --dry-run 和 --limit 5 试跑。
```

### 第 3 步：抽检一份 10 张批次的质检报告，校准你的及格线

拿上一批生成的 10 张图跑一遍 `image_qc_gate.py`，打开 `qc_report.html` 对照检查：AI 挑出来的废图是不是你真不想发出去的？如果发现它太严格把好图也拒了，让 AI 把评分门槛微调成 `总均分达到 4.0 且前两项结构与文字无硬伤即放行`，瞬间精准贴合你的团队审美标准。

## 安全与成本核验闸门

在启用技能调用与自动质检闭环时，请守牢这 4 个开关：

- [ ] **绝不为了省事关闭证书校验**：安装 `imagegen-gateway` 遇到网络下载波动时，按官方说明切 `method=git` 重试，绝不让 AI 关闭 TLS/SSL 安全校验。
- [ ] **视觉质检优先用高性价比轻量视觉模型**：质检只需“看懂有没有长歪和乱码”，用轻量低价多模态模型看图，单张质检成本往往不到生图费的二十分之一，切勿拿最贵旗舰推理模型去干批改废图的活。
- [ ] **死锁最大补跑次数为 1 次**：自动补跑必须记录 `retry_count`，超过 1 次仍不合格直接转人工看提示词本身是不是写得有歧义，彻底杜绝无限重试烧账单。
- [ ] **零计费体检先行**：每次更换电脑环境或更新密钥后，先对 Codex 说“使用 `$imagegen-gateway` 检查并修复生图环境，不要生成测试图片”，确认绿灯再干活。

## 常见翻车 1 分钟急救表

| 翻车现象 | 真实原因 | 1 分钟急救方案 |
| --- | --- | --- |
| **装完 `imagegen-gateway` 后，在当前对话里找不到 `$imagegen-gateway`** | 当前 Codex 任务启动时的技能发现缓存尚未刷新 | 直接**新建一个 Codex 任务**（如仍未出现则重启一次 Codex 客户端），无需重装技能。 |
| **`setup` 提示找不到 Python 3.11+ 环境** | 本机默认 Python 版本偏旧或尚未安装 | 让 Codex 检查本机可用 Python 解释器（Windows 尝试 `py -3`），或按提示确认后再安装官方 Python 3.11+。 |
| **自动质检把“刻意做的浅景深虚化背景”误判成整图模糊废图** | 本地清晰度算法计算了整张图而不是画面主体中心区域 | 让 AI 把模糊度检测范围改为“仅检测画面中心 50% 主体区域”，再结合视觉模型判断背景是否为高级景深虚化。 |
| **同一张图补跑 1 次还是出现怪异假字** | 原始业务 CSV 文案里含“做一张带中文标语的海报”之类冲突指令 | 在 `retry_queue.csv` 查看 AI 诊断理由，把文案里要求画文字的部分移交给上一章的本地 Pillow 叠字步骤，生图端只留纯底图需求。 |

## 本章实操清单

- [ ] 打开新 Codex 任务，复制本章安装指令卡完成 `lidongyx/hackstart-skill` 中 `skills/imagegen-gateway` 的一键安装与零计费验收。
- [ ] 新建 Codex 任务，用自然语言调用 `$imagegen-gateway` 生成 1 张测试商业图，确认默认直连 `gpt-image-2.5-flare` 且输出顺畅。
- [ ] 运行本章第二张指令卡生成 `scripts/image_qc_gate.py`，拿前两章产出的 5~10 张配图实测自动质检分流与 `qc_report.html` 验收报告。
