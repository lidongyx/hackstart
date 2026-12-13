---
displayed_sidebar: ai-pptSidebar
sidebar_position: 4
description: 深度盘点 GitHub 上最火的 AI 做 PPT 开源项目与 Agent Skill，用零代码大白话讲清它们的原理、优势和适用人群。
---

# GitHub 爆火的 PPT 开源项目与 Agent 技能全景

你可能听说过一个词——**GitHub**，或者最近在技术圈和效率圈刷屏的 **Agent Skill（AI 技能）**。很多职场人和老师一听到 GitHub、开源、Skill 就本能地摆手：“那是程序员玩的吧？我连代码长什么样都没见过！”

先别急着划走。**2025 到 2026 年，AI 做 PPT 领域最惊艳的一批技术突破，恰恰就诞生在 GitHub 的开源社区和 Agent Skill 生态里**——而且如今借助 **Codex、Claude Code、桌面端 AI 助手**，很多顶级技能根本**不需要你写一行代码**，只需要把一份写好规则的技能包“装”给 AI，再用大白话跟它提需求，就能做出比很多收费网站还要精美、还要原生可编辑、而且**资料不用上传第三方平台**的 PPT！

这一章，我们把 GitHub 上调研筛选出的**最流行、最值得关注的 9 大 PPT 开源方案与 Agent Skill**，按“普通人听得懂的语言”一次盘点清楚。

## 先花 30 秒搞懂：什么是 PPT Agent Skill？

打个最简单的比方：

- **普通 AI 聊天**：就像你在路边随便拉来一个聪明的高中生，说“帮我做个 PPT”。他懂很多知识，但不懂专业排版规则，也没有工具箱，只能给你写一坨文字。
- **装了 PPT Skill 的 AI（`SKILL.md`）**：就像你给这位高材生发了一本**《顶级咨询公司 PPT 制作标准操作手册》**，再配齐一整套专业尺子、画图工具和质检放大镜。以后只要你一提“做 PPT”，AI 就会自动翻开手册，严格按照步奏：**拆大纲 → 控字数 → 生成原生 `.pptx` → 自己截图检查有没有文字重叠 → 修好再交给你**。

最棒的是，`SKILL.md` 是一套开放标准，同一份 PPT 技能包可以在 Codex、Claude Code、Cursor 等多个主流 AI 工具里通用。

## 一、GitHub 五大爆款 PPT Agent Skill 横评

| 项目 / Skill 名称 | GitHub 来源 | 最终产出格式 | 核心杀手锏（大白话版） | 零基础推荐度 |
| --- | --- | --- | --- | --- |
| **官方 `pptx` Skill** | `anthropics/skills` (`skills/pptx`) | **原生可编辑 `.pptx`** | 行业标杆！既能从零做原生 PPT，也能精准改现有公司模板；自带 **LibreOffice 转图 + 视觉自检闭环**，AI 会自己看截图排查错位和遮挡 | ★★★★★（稳妥首选） |
| **`ppt-master`** | `hugohe3/ppt-master` | **原生可编辑 `.pptx`** | 吃进 PDF/Word/网页/Markdown，输出全原生形状、真实图表和**可编辑数学公式（OMML）**；支持复用指定母版，还能给每页自动配语音导出讲解视频 | ★★★★★（全能黑马） |
| **`frontend-slides`** | `zarazhangrui/frontend-slides` | **单文件动态 HTML** | 专治审美疲劳！提出“先看样板再选风格”机制，先给你出 3 种截然不同的封面预览在浏览器挑，最终生成一个双击就能放、带丝滑动画的高颜值演示文件 | ★★★★☆（颜值天花板） |
| **`PPTAgent`** | `icip-cas/PPTAgent` | **原生可编辑 `.pptx`** | 中科院团队开源的反思型多智能体框架；能把复杂长文和研究资料拆解成结构化幻灯片，边生成边做视觉反思迭代 | ★★★★☆（深度资料强） |
| **`baoyu-skills`** (`baoyu-slide-deck` / `baoyu-diagram`) | `JimLiu/baoyu-skills` | **幻灯片策划 + 高清信息图/配图** | 宝玉老师开源的爆火内容创作技能全家桶；特别擅长中文内容结构化、封面视觉、高清架构图与配套信息图生成 | ★★★★☆（配图与中文策划强） |

## 二、GitHub 四大开源 PPT 应用与转换神器

除了以 `SKILL.md` 形式挂载到 AI 助手里的技能包，GitHub 上还有四类非常实用的开源软件与工具：

### 1. 开源自托管网页平台（适合单位内网 / 重视隐私）
- **`presenton/presenton`（Presenton）**：被称为“开源版 Gamma”。你可以把它装在自己的电脑或单位服务器上，接入自己的大模型 Key 或本地开源模型（如 Ollama），支持自定义品牌模板，输出**真正原生可编辑的 `.pptx`**，还内置了 MCP 接口让其他 AI 助手调用。
- **`sligter/LandPPT`（LandPPT）**：功能全面的开源 PPT 平台，支持把 PDF、Word、Markdown 转成幻灯片，带联网调研、多模型切换和语音旁白生成能力。
- **`Anionex/banana-slides`（banana-slides）**：主打“像聊天一样做 PPT（Vibe PPT）”，支持用自然语言直接局部修改某一页内容（例如“把第 3 页改成一个案例对比”），并支持导出可编辑 `.pptx`。

### 2. 直接遥控 PowerPoint 的桥梁（MCP）
- **`GongRzhe/Office-PowerPoint-MCP-Server`**：通过 **MCP（模型上下文协议，可以理解成给 AI 接上操纵本地软件的遥控器）**，让 AI 助手直接读写本机的 PPT 文件、调整母版、修改图形和数据图表。

### 3. HTML 高颜值页面 → 可编辑 PPTX 转换器
- **`atharva9167j/dom-to-pptx`** 与 **`Hasasasa/html-to-editable-pptx`**：专门解决“AI 写的网页版 PPT 颜值无敌，但老板非要 `.pptx` 文件”的矛盾。它们能直接读取网页里每个文字块和形状的精确坐标与样式，还原成原生可编辑的 PowerPoint 幻灯片，不再依赖容易碎裂的旧式 PDF 中转。

### 4. NotebookLM / 图片 / PDF → 可编辑 PPTX 逆向神器
- **`laihenyi/NBLM2PPTX`**（macOS 专用）、**`neosun100/notebookLM2PPT`**、**`aarontzeng/Appt-OCR`**、**`Tansuo2021/OCRPDF-TO-PPT`**：专门攻克 NotebookLM 导出的“死图版 PPTX”和扫描 PDF 课件。核心黑科技是 **OCR 识别文字 + LaMa AI 无痕擦除原图背景文字 + 重建原生可编辑文本框**，改字时彻底告别“重影”。

## 三、在线 SaaS 工具 vs GitHub 技能/开源方案，小白怎么选？

很多人看完会问：“听起来 GitHub 这些 Skill 好厉害，那我还需要用 WPS AI 或 Gamma 吗？”

答案是：**两者不是谁取代谁，而是解决不同层面的需求。**

| 对比维度 | 在线 SaaS 工具（WPS AI / Gamma / 博思等） | GitHub PPT Skill（`pptx` / `ppt-master` / `frontend-slides` 等） |
| --- | --- | --- |
| **上手难度** | 几乎为零，打开网页注册就能点 | 需要一个支持 Skill 的 AI 助手（如 Codex / Claude Code），首次配好后以后每次只说中文 |
| **数据隐私** | 资料必须上传到工具商云端服务器 | **可全程在本地电脑生成**，敏感财报、未公开教案更安心 |
| **模板与品牌定制** | 主要套用平台自带模板，深度改母版较难 | **可以严格读取并复刻你公司/学校的专属 `.pptx` 母版** |
| **排版自由度与上限** | 规整稳妥，但看多了容易“撞模板” | 可借助网页视觉（HTML）或代码级精排实现设计工作室水准，且带视觉自检 |
| **使用成本** | 大多按月/按次收会员费或导出解锁费 | 技能本身开源免费，只需消耗你已有的 AI 对话/API 额度 |

> **给纯小白的安心提示**：如果你今天连软件都不想多装一个，只看本小册的**在线工具路线（第 1–4 部分）**就已经能做出极好的 PPT；如果你平时就在用 HackStart 配套的 Codex 或 Claude 类工具，花 10 分钟按**第 5 部分**装上一个 PPT Skill，你会立刻打开新世界的大门。

## 本章实操清单

- [ ] 记住这 3 个 GitHub 明星技能的名字和用途：**官方 `pptx` Skill**（最稳的原生改稿与生成）、**`ppt-master`**（带原生可编辑数学公式与模板复刻）、**`frontend-slides`**（最高颜值的动态演示）。
- [ ] 根据自己的实际情况打个勾：我是先从**纯网页/办公软件路线**入手，还是准备同步体验 **AI 助手 + PPT Skill** 路线？
