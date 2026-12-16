---
sidebar_position: 1
title: 30 分钟用 AI 调外部 API 做一个批量生图与图生视频小工作台
description: 零手写代码，用 Codex 或 Antigravity 按需求规格书搭建本地 Web 批量视觉工作台，读取 5 行脱敏商品 CSV 调用生图与异步图生视频 API，内置轮询重试、每日费用熔断与成本台账。
---

# 30 分钟用 AI 调外部 API 做一个批量生图与图生视频小工作台

这是一个面向电商视觉运营、信息流投放、内容工作室与一人公司主理人的实战 Workshop。在网页工具里一张张粘贴提示词、等出图再手动上传做图生视频，跑 5 个 SKU 就已经点到手软，还算不清到底花了多少钱。本次 60 分钟实战**全程零手写代码**：你只需把清晰的需求规格书交给 **Codex** 或 **Antigravity**，就能跑通“准备 5 行脱敏商品 CSV 与 `.env` 费用锁 → AI 生成本地 Web 工作台 → 调用生图与异步图生视频 API → 验收预览画廊与结构化成本台账”的完整工程化流水线。

## Workshop 参数

| 参数 | 内容 |
| --- | --- |
| 难度 | 进阶，3 / 5 |
| 预计操作时间 | 60 分钟 |
| 最终成果 | 可运行的本地 Web 批量视觉工作台、5 组图文/视频预览画廊、结构化成本台账（`cost_ledger.csv`）与熔断实测记录 |
| 需要准备 | Codex 或 Antigravity、Python 3 或 Node.js 运行环境、生图/视频 API 测试余额（如 $5 或 ¥20，可用下文 5 行测试 CSV） |
| 推荐工具 | Codex / Antigravity + GPT Image / Flux / Seedream API + Kling / Seedance / Veo / Wan API（官方或 Fal 聚合） |

让 AI 替你写外部 API 工具的秘诀不是“上来就喊做个超级平台”，而是**先把 `.env` 密钥隔离、异步轮询超时、单行冒烟测试和硬性每日预算熔断写进需求规格书，再一键生成**。

## 工作流一览

```mermaid
flowchart LR
    A["1. 准备 5 行 CSV 与 .env 费用锁"] --> B["2. 投喂规格书让 AI 建本地工作台"]
    B --> C["3. 单行冒烟与批量调用图文 API"]
    C --> D["4. 核对预览画廊与成本熔断台账"]
    D --> E["5. 质检出片并提交打卡"]
```

## 你要完成的事情

1. 准备 5 行脱敏商品 `products_demo.csv` 与 `.env` 配置文件，锁定每日预算硬上限（如 `$2.00`）并配置 `.gitignore`。
2. 零手写代码，用标准化规格任务卡让 Codex / Antigravity 生成本地后端 + 网页工作台。
3. 理解“同步生图 + 异步提交与轮询图生视频”机制，先跑通 Dry-Run 估价与第 1 行冒烟测试。
4. 批量生成 5 组视觉素材，导出结构化成本台账并在预览画廊完成人工画面抽检与熔断验真。
5. 提交工作台预览画廊截图、脱敏成本台账与复盘打卡。

进入 [01 准备 5 行脱敏商品 CSV 与 .env 成本熔断锁](#01-csv-env-budget) 开始。


<a id="01-csv-env-budget"></a>

## 01 准备 5 行脱敏商品 CSV 与 .env 成本熔断锁

新建空项目文件夹 `media-batch-studio/`，先不要写任何代码，把下面这份**开箱即用的 5 行脱敏商品 CSV** 保存为 `products_demo.csv`（涵盖 5 个常见电商静物场景，不含任何真实品牌 Logo 或未授权人物肖像）：

```csv
sku_id,product_name,scene_style,image_prompt,motion_prompt,aspect_ratio,video_seconds
SKU01,磨砂保温随行杯,极简清晨桌面,"Matte sage green insulated travel tumbler on light oak desk with soft morning window light, commercial product photography, crisp focus","Slow smooth camera orbit around the tumbler with gentle rising warm steam",9:16,5
SKU02,原木香薰氛围灯,温馨卧室床头,"Minimalist walnut wood aroma diffuser lamp glowing softly on linen bedside table, cozy warm bokeh, studio lighting","Gentle pulsing warm amber light with subtle floating mist drifting upward",9:16,5
SKU03,轻量碳纤维折叠伞,都市雨后街景,"Sleek matte black compact folding umbrella resting on wet slate stone with soft raindrops and neon reflections","Slow push-in shot with tiny raindrop ripples shimmering on the canopy",9:16,5
SKU04,头戴式降噪耳机,科技极简棚拍,"Silver matte wireless over-ear headphones floating slightly above brushed aluminum stand, dramatic rim lighting, clean background","Subtle slow vertical levitation and smooth 15-degree product turn",16:9,5
SKU05,冷萃咖啡玻璃礼盒,日系精品咖啡馆,"Minimalist amber glass cold brew coffee bottle beside ice glass on travertine stone tray, crisp sunlit shadows","Slow dolly-in as golden light shifts softly across the glass bottle and ice cubes",9:16,5
```

再把凭据与预算边界按下面这张规范表放进项目根目录的 `.env`（同时在 `.gitignore` 中加入 `.env` 与 `outputs/`，**绝对禁止把真实 API Key 写入前端 HTML、提示词或 Git 仓库**）：

| 环境变量 | 示例占位值 | 作用与安全要求 |
| --- | --- | --- |
| `IMAGE_API_PROVIDER` | `gpt-image` / `flux` / `seedream` | 指定生图模型通道（官方或 Fal 聚合接口） |
| `IMAGE_API_KEY` | `YOUR_IMAGE_API_KEY_HERE` | 仅由本地后端读取，严禁暴露到浏览器端 |
| `VIDEO_API_PROVIDER` | `kling` / `seedance` / `veo` / `wan` | 指定异步图生视频通道（Fal 或官方 API） |
| `VIDEO_API_KEY` | `YOUR_VIDEO_API_KEY_HERE` | 与生图密钥独立管理，测试期先设低额配额 |
| `DAILY_BUDGET_USD` | `2.00` | **每日硬性费用熔断上限**，达到即拒绝新任务 |
| `MAX_CONCURRENCY` | `2` | 最大并发数，避免瞬时触发 429 限流报错 |

### 通过标准

- 已准备好 5 行脱敏 `products_demo.csv` 与含占位变量的 `.env.example` / 本地 `.env`，并确认 `.gitignore` 已忽略 `.env`。
- 已明确自己本轮测试的每日费用上限（建议首轮设 `$1.00 - $2.00` 或等效人民币上限）。


<a id="02-ai-build-workbench"></a>

## 02 零手写代码让 AI 搭建批量生图与图生视频工作台

外部生图 API 通常几秒内直接返回图片，但**图生视频 API（Kling / Seedance / Veo / Wan）基本是异步任务模式**：提交请求拿到 `task_id` → 每隔 5 秒轮询一次任务状态 → 完成后下载视频落盘。如果没做好幂等跳过、超时保护和失败限次重试，脚本一旦报错死循环就会悄悄烧光余额。

直接打开 **Codex** 或 **Antigravity**，把下面这张需求规格任务卡完整发给它，让它一次把本地工作台搭建好并帮你启动服务：

### 给 AI 的本地批量视觉工作台规格任务卡

```text
请在本目录（media-batch-studio/）帮我零基础搭建一个本地 Web 批量生图与图生视频工作台，技术栈优先选用我本机已安装的 Python（FastAPI/Flask）或 Node.js（Express）+ 单页原生 HTML，并严格满足以下工程规范：
1. 密钥与安全隔离：
   - 所有 API Key 仅在后端从 .env 读取，绝不能出现在前端代码或接口返回值里；同步生成 .gitignore（包含 .env 与 outputs/）和 .env.example。
2. CSV 导入与 Dry-Run 费用预演：
   - 网页支持加载 products_demo.csv 并以表格预览 5 行数据；
   - 必须提供【Dry-Run 预估费用】按钮：不发起任何付费 API 请求，按单价配置算出本批预计生图费、视频费与总费用，并对比 DAILY_BUDGET_USD。
3. 两阶段流水线与异步容错：
   - 阶段一（生图）：调用 .env 指定的生图 API 生成图片并存入 outputs/images/{sku_id}.png，支持勾选“仅跑第 1 行冒烟测试”；
   - 阶段二（图生视频）：仅对勾选通过的图片提交异步图生视频任务，支持 task_id 落盘、每 5 秒轮询状态、单任务最长超时 300 秒、仅对 429/5xx 最多指数退避重试 2 次（对 4xx 参数错误禁止重试）；
   - 幂等保护：若 outputs/ 中对应成品已存在，默认跳过不重复扣费。
4. 硬性每日费用熔断与成本台账：
   - 每次真正发起付费调用前，先读取 outputs/cost_ledger.csv 累计当日已花金额；若本次调用将超过 DAILY_BUDGET_USD，立即熔断拦截并在页面弹窗告警；
   - 每次调用无论成功或失败均追加记录到 outputs/cost_ledger.csv（列：时间,sku_id,阶段,模型通道,任务ID,状态,耗时秒,重试次数,估算费用USD,失败原因）。
5. 预览画廊（Gallery）：
   - 网页下方自动以卡片画廊并排展示每个 SKU 的提示词、生成图、视频播放器、耗时、单件成本与人工质检标记（通过 / 重跑 / 淘汰），并支持一键导出 cost_ledger.csv。
请先检查本机环境，搭建完成后给出启动命令和本地访问地址（仅监听 127.0.0.1）。
```

### 通过标准

- 本地工作台在 `http://127.0.0.1` 正常打开，成功读取 5 行 CSV，点击 **Dry-Run 预估费用** 能正确算出预算而不产生实际扣费。
- 代码结构清晰包含后端、前端画廊、`.env.example` 与 `.gitignore`，全程无需手写代码。


<a id="03-smoke-test-cost-qa"></a>

## 03 单行冒烟、批量出片与成本台账人工复核

正式批跑 5 行前，先按**“先测熔断 → 再跑第 1 行冒烟 → 最后批跑剩余 4 行”**的顺序操作，并逐项过完下面 **5 道防错与质量核验防线**：

| 复核项 | 常见翻车表现 | 人工防错核验动作 |
| --- | --- | --- |
| 费用熔断真实生效 | 写着有上限，真跑起来却拦不住 | 临时把 `DAILY_BUDGET_USD` 改成 `0.01` 点一次运行，亲眼确认被拦截报错后再改回真实预算 |
| 密钥安全防泄漏 | 前端请求直接把 Key 暴露在浏览器 Network 面板 | 打开浏览器开发者工具确认请求只发往 `127.0.0.1`，且项目里无硬编码 Key |
| 轮询与防重复扣费 | 同一个 SKU 重复点提交扣了两次视频费 | 核对 `cost_ledger.csv`，确认每条 `sku_id` 在生图/视频各计费 1 次，已存在文件会自动跳过 |
| 画面穿帮与商品畸变 | 杯身多出奇怪文字、液体漂浮穿模、产品比例变形 | 在预览画廊逐条播放 5 组图与视频，标出 `通过 / 仅改提示词重跑 / 淘汰` |
| 版权与商拍合规 | 生成素材夹带真实大牌 Logo 或未授权人物脸孔 | 人工确认所有测试成品无侵权标识、无敏感元素，符合商业展示规范 |

### 给 AI 的异常排障与成本台账复盘任务卡

```text
请读取我本地的 outputs/cost_ledger.csv，帮我完成一次批量出片成本与稳定性体检：
1. 分别统计生图阶段与图生视频阶段的：总任务数、成功率、平均单件耗时（秒）、平均单件成本与总支出；
2. 列出所有触发过重试或失败的 sku_id 与具体报错码，给出 1 条最直接的修复建议（如调整提示词、降并发或换通道）；
3. 按我本月假设要出 100 组“1 图 + 1 条 5 秒视频”估算总 API 费用，帮我评估后续是否需要控制视频长度或分层选模型。
```

### 通过标准

- 实测验证过费用熔断开关有效，并通过“1 行冒烟 + 4 行批量”产出了完整预览画廊与 `cost_ledger.csv`。
- 已完成 5 组画面的人工质量标记，摸清了单图与单视频的真实成本与平均耗时。


<a id="04-review"></a>

## 04 验收与提交打卡

确认满足以下全部检查项后即可提交打卡：

- [ ] 全程零手写代码，已用 Codex 或 Antigravity 搭建出本地 Web 批量生图与图生视频工作台。
- [ ] API 密钥严格隔离在 `.env`（且已加入 `.gitignore`），通过实测验证每日费用熔断生效。
- [ ] 已使用 5 行脱敏商品 CSV 跑通 Dry-Run 估价、单行冒烟与批量出片，生成完整预览画廊。
- [ ] 已导出并核对 `cost_ledger.csv`，完成全部成品的画面穿帮抽检与单件成本复盘。

### 最终交付模板

```md
### 批量生图与图生视频工作台交付记录
- 使用的 AI 开发助手与选用的生图/图生视频 API 通道：
- 本地工作台技术栈与熔断实测结果（调低预算是否成功拦截）：
- 批跑统计（成功生图数 / 成功视频数 / 平均耗时 / 实测单组图文视频总成本）：

### 画面质检与稳定性复盘
- 5 组预览画廊的人工验收分布（直接通过 / 改词重跑 / 淘汰）与典型翻车画面：
- 异步轮询或重试过程中遇到的 1 个问题及解决方式：

### 复盘
- 相比过去在网页一个个手点生成，这套本地工作台帮我省下了哪些重复环节：
- 下一版我最想让 AI 帮这个工作台新增的 1 个实用功能（如自动叠商品水印/分批导出）：
```

提交脱敏后的“本地工作台预览画廊截图”“`cost_ledger.csv` 成本统计截图”与复盘记录，即完成本次 Workshop 打卡。
