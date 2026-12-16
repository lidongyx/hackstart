---
title: "一张图分清 Skill 与 MCP：为什么装对 5 个高赞开源包比背 100 条提示词管用"
description: "用大白话和一张架构图彻底分清 Skill、MCP 与普通提示词的本质区别，盘点 GitHub 高赞开源底座仓库与 HackStart 技能库，帮你 10 分钟搭建第一套零基础办公扩展组合。"
displayed_sidebar: github-skills-mcp-officeSidebar
sidebar_position: 1
preview: true
---

# 一张图分清 Skill 与 MCP：为什么装对 5 个高赞开源包比背 100 条提示词管用

周一早上九点半，市场部小陈对着 AI 对话框叹了口气。他电脑里收藏了足足 120 条“神级办公提示词”：写周报的、做 PPT 大纲的、改写公众号的、分析 Excel 数据的……可每次开工还是手忙脚乱——先翻笔记找提示词，粘贴进去，AI 吐出一大段纯文字；接着手动复制到 PowerPoint 里一页页调字体，再去浏览器一家家查竞品网页，最后改完发现文章里全是“综上所述”“赋能抓手”的浓重机器味。

很多人把 AI 用成了“高级打字机”，核心原因不是模型不够聪明，而是**你一直在用“临时口头嘱咐（提示词）”去硬扛“专业岗位规范（Skill）”和“外部手脚接口（MCP）”才能干的活**。在 Codex、Antigravity、Claude Code 等新一代桌面 AI Agent 生态里，真正拉开效率差距的，往往不是谁背的提示词更多，而是谁给 AI 装对了 5 个经过全球数万用户打磨的开源 Skill 与 MCP。

## 一张图看懂：提示词、Skill 与 MCP 各自管什么

把你的 AI 助手想象成一位刚入职的超级实习生：模型本身是它的“智商”，**提示词**是你当场口头交待的一句话，**Skill（技能包）**是贴在工位上的《岗位标准作业手册 + 模板工具箱》，而 **MCP（Model Context Protocol，模型上下文协议）** 则是公司给它配的“门禁卡与外设插口”——装上它，实习生才能真正打开浏览器、连接图表引擎、读取外部网页或触发工作流。

```mermaid
flowchart LR
    U["职场人一句需求（例如：调研竞品并交汇报）"] --> A["AI Agent 大脑（Codex / Antigravity / Claude Code）"]
    A --> S["Skill 技能包：教它怎么做（SOP + 规范 + 脚本）"]
    A --> M["MCP 服务器：给它配手脚（浏览器 / 图表 / 抓取 / 工作流）"]
    S --> S1["例：ppt-master 做可编辑 PPT / humanizer 去 AI 味"]
    M --> M1["例：playwright-mcp 控网页 / mcp-server-chart 出商业图"]
    S1 --> O["直接交付本地成品文件（PPTX / 图表 / 清洗后文档）"]
    M1 --> O
```

为了让你彻底不再把三者搞混，下面这张“三兄弟分工对照表”建议直接收藏：

| 对比维度 | 普通提示词（Prompt） | Skill 技能包（`SKILL.md` + 配套脚本） | MCP 服务器（工具连接器） |
| --- | --- | --- | --- |
| **一句话人话解释** | 每次现讲一遍的“口头嘱咐” | 装进文件夹随时调用的“专家 SOP 手册” | 插在 AI 上的“USB 扩展坞与外部权限” |
| **存放在哪里** | 散落在微信收藏、备忘录、聊天记录里 | 本地或项目技能目录（如 `.agent/skills`、`~/.claude/skills`） | 客户端的 MCP JSON 配置文件中，按需启动服务 |
| **解决什么痛点** | 临时改一段话、头脑风暴 | 固化复杂流程、排版美学、审校规范、避免反复返工 | 打通浏览器、实时网页、商业图表、知识库与自动化平台 |
| **代表开源仓库** | 各类零散提示词合集 | `anthropics/skills`、`hugohe3/ppt-master`、`blader/humanizer` | `microsoft/playwright-mcp`、`antvis/mcp-server-chart` |

## 值得第一时间收藏的 GitHub 高赞 Skill 底座与导航合集

零基础职场人千万别一头扎进 GitHub 的几万个仓库里大海捞针。真正稳妥的做法，是先认准下面这批经过社区反复验证的“官方底座 + 精选目录”，再配合 [HackStart 精选技能库](/resources/?category=skills) 的中文分类检索，1 分钟锁定最顺手的扩展：

| 开源仓库（GitHub 真实路径） | 定位与核心价值 | 最适合哪类职场人先看 |
| --- | --- | --- |
| `anthropics/skills` | Anthropic 官方 Agent 技能公共库，定义了标准 `SKILL.md` 结构与文档处理范式 | 所有新手必看，作为“规范长什么样”的标杆模板 |
| `obra/superpowers` | 现象级高赞智能体技能框架与执行方法论，强调先拆解计划、再分步执行与复核 | 经常让 AI 跑长任务、怕它中途跑偏胡来的项目负责人 |
| `mattpocock/skills` 与 `addyosmani/agent-skills` | 高赞通用执行与工程化质量护栏 Skill，擅长把复杂任务拆成可验收的小步 | 需要严格按清单核对交付质量的产品、运营与效率极客 |
| `VoltAgent/awesome-openclaw-skills` | 收录超过 5,400 个按场景分类的 OpenClaw 生态技能目录，覆盖办公到自动化 | 想按行业快速逛清单、寻找细分小众工具的探索者 |
| `composio-community/awesome-codex-skills` | 面向 Codex 生态整理的实用工作流技能集，强调真实业务串联 | 日常主力使用 Codex 处理本地文件与跨工具任务的职场人 |
| `KKKKhazix/khazix-skills` | 中文实用 AI Skills 精选合集，紧贴国内内容创作与办公习惯 | 希望直接拿到中文语境优化、少折腾英文规则的创作者 |
| `lidongyx/hackstart-skill` | HackStart 官方开源技能仓库（如配图网关 `imagegen-gateway`），专为国内零技术办公优化 | 已接入 HackStart 底座、想一键解锁高质量生图与办公流水的学员 |

## 手把手 3 步：先配齐你的“零基础 5 件套”，别一口气装 50 个

新手最容易犯的错就是“松鼠症”——看到 GitHub 上哪个仓库点赞高就往电脑里塞，结果装了 30 个 Skill 和 10 个 MCP 后，AI 启动变慢、每次对话光读工具说明就烧掉一大半上下文额度，回答反而变傻。正确起步节奏非常简单：

1. **先确认底座已就位**：确保你已经装好至少一款支持 Skill 与 MCP 的桌面 Agent（如 Codex、Antigravity 或 Claude Code），并且配好了可用模型接口。还没搭好的同学，先花 5 分钟按 [AI Agent 零基础底座配置指南](/docs/agent-foundation-setup/intro/) 跑通环境。
2. **用“3 个 Skill + 2 个 MCP”的黄金配比开局**：按自己每周重复次数最多的活挑 5 个——例如办公汇报党先装 `hugohe3/ppt-master`（可编辑 PPT）+ `blader/humanizer`（去 AI 味）+ `lidongyx/hackstart-skill` 中的 `imagegen-gateway`（定制配图），再配 `antvis/mcp-server-chart`（商业图表 MCP）与 `microsoft/playwright-mcp`（网页自动化 MCP）。
3. **直接让 Agent 帮你做“技能盘点与选型建议”**：不用自己翻英文 README，把下面这张提示词卡复制发给你的 AI 助手，让它结合你当前目录已装扩展，给出最轻量的升级清单。

### 可直接复制：让 Agent 盘点现状并规划“5 件套”的提示词卡

```text
我是一名非技术背景的职场人，日常最高频的 3 项工作分别是：
1. 【例如：每周整理部门周报和月度复盘 PPT】
2. 【例如：收集行业竞品动态并输出公众号或内部简报】
3. 【例如：把零散 PDF、网页资料整理成个人知识库】

请帮我做两件事（先不要自动安装任何仓库）：
1. 检查我当前工作区和用户技能目录里已经安装了哪些 Skill 和 MCP，用中文表格列出它们的名称、作用和是否处于启用状态；
2. 结合我上面 3 项高频工作，从 GitHub 高赞开源生态（优先参考 anthropics/skills、ppt-master、humanizer、antvis/mcp-server-chart、playwright-mcp 等成熟方案）中，为我推荐一套“不超过 3 个 Skill + 2 个 MCP”的最小起步组合，并说明每一个能替我省掉哪一步手工活。
```

## 安全审计与人工核验标准

哪怕只是起步认识生态，也要在第一天立下两条不可突破的安全底线：

- **分清“只读规范”与“可执行外设”**：纯 Markdown 规则构成的 Skill 风险极低，你可以像读 Word 一样亲眼看完；但带本地脚本的 Skill 或需要联网、读写文件的 MCP 具备真实操作权限，**安装前必须经过下一章的五步体检法**。
- **拒绝用“盲目装全套”替代业务判断**：高赞仓库只是把高手的方法论封装好了，最终发给老板的图表口径、发到公众号的事实数据，必须由你本人做终审抽查，绝不能因为“装了大厂 Skill”就闭眼直接发出去。

## 常见翻车急救表

| 翻车现场 | 真实病因 | 1 分钟急救招式 |
| --- | --- | --- |
| **装了 Skill 却感觉 AI 完全没用上** | 只是把文件夹丢在桌面，没放进 Agent 识别的技能目录，或提问时没触发对应关键词 | 在对话里直接点名该技能名称（例如“请调用 ppt-master 技能执行”），并让 Agent 检查技能目录路径是否正确。 |
| **把 MCP 链接直接当 Skill 文件夹下载了** | 混淆了两者形态：MCP 需要以服务进程方式登记在 JSON 配置文件里，不能只靠放 `SKILL.md` | 核对仓库 README 里是否写了 `mcpServers` 配置段；凡是要配 JSON 启动命令的，统一按第 1 部分第 3 节的 MCP 姿势接入。 |
| **一口气装了十几个扩展，AI 回复变慢还报错** | 过多工具描述挤占了上下文窗口，导致模型注意力分散甚至触发长度上限 | 立刻停用近两周没用过的 MCP 与冗余 Skill，保持当前工作流同时启用的外部工具控制在 5 个以内。 |

## 本章实操清单

- [ ] 用自己的话复述一遍“Skill 管怎么做、MCP 管配手脚”的区别，并在笔记本写下你本周最想交给 AI 接管的 2 个重复性办公动作。
- [ ] 打开 [HackStart 精选技能库](/resources/?category=skills) 浏览一遍五大分类，收藏 3 个最贴合你岗位的备选仓库名称。
- [ ] 把本章的“现状盘点提示词卡”发给你的桌面 Agent，拿到属于自己的“3 Skill + 2 MCP”最小起步蓝图。
