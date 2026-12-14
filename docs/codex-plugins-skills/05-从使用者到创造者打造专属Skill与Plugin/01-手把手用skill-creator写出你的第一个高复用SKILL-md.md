---
title: "手把手用 skill-creator 写出你的第一个高复用 SKILL.md"
description: "从零解剖一个高复用 Skill 的标准目录结构（SKILL.md、references/、scripts/），手把手教你用系统内置 skill-creator 创建专属技能、用 skill-installer 探索精选技能，并在新线程完成触发验收。"
displayed_sidebar: codex-plugins-skillsSidebar
sidebar_position: 1
---

# 手把手用 skill-creator 写出你的第一个高复用 SKILL.md

前面四部分，你已经学会了挑选、弱网稳装和组合使用官方与社区的插件和技能。但真正让你和普通用户彻底拉开代差的时刻，是你**开始把自己的独家业务流程、团队规范和踩坑经验写成专属 Skill 的那一天**。

想一想你电脑里是不是总有几件事：每次都要写 400 字长提示词提醒 Codex“先看哪个目录、命名按什么格式、别碰哪些文件、改完必须跑哪两条检查命令”？只要重复超过 3 次，就别再复制粘贴了——**用系统内置的 `$skill-creator`，10 分钟就能把它变成一句 `$你的技能名` 永久复用的标准 SOP。**

## 写之前先看一眼：先用 `$skill-installer` 避免重复造轮子

动手写自己的 Skill 前，先用系统内置的 **`$skill-installer`** 查一眼官方精选库（curated skills）里是不是已经有人写好了现成的：

```text
# 查看官方可安装的 curated skills 列表
$skill-installer
请列出当前可安装的官方 curated skills，并按研发、文档、部署分类给我简单说明。

# 如果看到需要的技能（例如 linear），直接安装
$skill-installer linear
```

如果身处中国大陆弱网环境导致 GitHub 拉取超时，老办法照样灵：**下载对应技能仓库的 Zip，解压后把包含 `SKILL.md` 的子文件夹直接拷进 `~/.agents/skills/`（Windows 为 `C:\Users\你的用户名\.agents\skills\`）即可。**

## 解剖一个专业级 Skill 目录长什么样

最小可用的 Skill 只需要一个文件夹加一个 `SKILL.md`；但要想做到既不撑爆上下文、又次次稳定发挥，专业 Skill 通常长这样：

```text
docs-maintainer/                 <── 技能目录名（小写英文加连字符，与 name 字段保持一致）
├── SKILL.md                     <── 核心大脑：YAML 触发头 + 简洁清晰的执行步骤与验收标准
├── references/                  <── 按需加载的“参考书架”：长模板、字段词典、风格手册
│   ├── frontmatter-rules.md
│   └── tone-checklist.md
└── scripts/                     <── 确定性“机械手”：重复检查脚本（省 Token 且零出错）
    └── check_mdx.py
```

### 一份标准 `SKILL.md` 最小黄金模板

```markdown
---
name: docs-maintainer
description: 当需要新增、修改或审查 Docusaurus 文档站（docs/ 目录）内容、排查 MDX 语法与侧边栏配置时使用；仅回答通用技术问题或修改业务后端代码时不要使用。
---

# Docusaurus 文档站维护规范

## 执行前必读
1. 先读取仓库根目录 `AGENTS.md`，遵守项目路由与禁止修改目录边界。
2. 如涉及元数据与排版细则，按需读取 `references/frontmatter-rules.md`。

## 标准工作流
1. **范围确认**：列出将要新建或修改的文档路径与侧边栏位置，改动超过 3 篇时先停下来确认。
2. **安全编辑**：正文中的 `<`、`{` 若非合法 JSX 标签，一律放进反引号或转义，避免 MDX 编译崩溃。
3. **强制验收**：改完后必须运行 `pnpm typecheck` 与 `pnpm build`，全部通过才允许汇报完成。

## 交付输出格式
汇报时必须附带：修改文件清单、构建验证命令结果、以及需要人工抽查的重点页面路径。
```

## 手把手 4 步：用 `$skill-creator` 生成并跑通你的第一个 Skill

你完全不需要自己硬背格式，直接召唤 Codex 内置的 **`$skill-creator`** 替你搭骨架、调描述、生成校验脚本：

### 第 1 步：决定放全局目录还是项目目录
- **跨所有项目都要用**（例如“会议纪要整理”“发票台账汇总”）：放到 `~/.agents/skills/技能名/`；
- **只服务当前这一个仓库**（例如“本公司文档站发布检查”）：放到 `项目根目录/.agents/skills/技能名/`，顺手提交进 Git，团队同事拉代码自动生效。

### 第 2 步：把需求发给 `$skill-creator` 生成初版

```text
$skill-creator
我想创建一个名为【docs-maintainer】的新技能，存放到【~/.agents/skills/docs-maintainer】（或当前项目的 .agents/skills/docs-maintainer）：

【触发场景】：当我在 Docusaurus 文档站中新增、改写或审查 docs/ 目录下的教程文章时触发。
【不要触发】：当我只是讨论业务架构、修改后端 API 或做普通闲聊问答时绝对不要触发。
【固定步骤】：
1. 动笔前先读仓库根目录 AGENTS.md，了解禁改文件与目录规范；
2. 编写或修改文档时严格校验 YAML frontmatter 和 MDX 语法转义；
3. 改完后自动运行 `pnpm typecheck` 和 `pnpm build` 做强制构建验收；
4. 如果有任何长规范清单，请拆分到 references/ 文件夹，保持 SKILL.md 主体精炼可读。

请先帮我设计目录结构、YAML description 和正文草稿，确认后再落盘写入文件。
```

### 第 3 步：重点打磨顶部的 `description`（决定触发精度的生死线）

90% 的自建 Skill 不好用，问题都出在 `description` 写得太敷衍。对比下面两种写法，高下立判：

| 写法对比 | 示例 | 实际使用结果 |
| --- | --- | --- |
| **反面教材（模糊空泛）** | `description: 用来帮忙写文档和改文件的技能。` | 每次你改任何代码或问个问题它都瞎触发，最后烦得想删掉 |
| **专业写法（正向触发 + 负向排除）** | `description: 当在 Docusaurus 仓库中新增、重构或审查 docs/ 目录 Markdown 文档、核对 frontmatter 与构建验收时使用；处理普通代码重构、数据库迁移或闲聊问答时不要使用。` | 该上场时一唤就灵，不该上场时绝不添乱 |

### 第 4 步：重启 / 新开线程做双面冒烟验收

文件写完后，**务必重启 Codex 或新开一个干净线程**，连续测两个场景：
1. **正向显式测试**：直接输入 `$docs-maintainer 请帮我检查 docs/ 下最新一篇文档的 frontmatter 是否完整（只读不改文件）`，看它是否按你写的步骤执行；
2. **负向防误触测试**：问一句“请帮我写一段 Python 冒泡排序”，确认它没有画蛇添足跑去读你的文档维护规范。

## 高频翻车与 1 分钟急救表

| 常见翻车现象 | 背后真实原因 | 1 分钟急救做法 |
| --- | --- | --- |
| **用 `$skill-creator` 生成完文件，马上在同一个窗口试 `$新技能名` 提示找不到** | 当前对话线程在启动时没加载到新落盘的目录 | 新建一个全新线程（桌面端必要时重启 Codex App），新技能立刻出现。 |
| **手动建了 `SKILL.md`，但忘了写顶部的 `---` YAML 元数据块** | Codex 靠顶部 `name` 与 `description` 建立索引 | 补全标准的 `---` 包裹的 `name` 和 `description` 两行，且目录名与 `name` 保持一致。 |
| **把 5,000 字的公司全套排版圣经全塞进 `SKILL.md` 正文里** | 主文件过于臃肿，严重浪费上下文并稀释核心步骤注意力 | 把核心流程压缩在主文件（控制在 100~200 行以内），长规范和案例全部搬进 `references/` 按需读取。 |
| **想分享给同事，却把项目专属路径（如 `/Users/张三/Desktop`）写死在技能里** | 路径硬编码导致换台电脑就报错 | 一律改用相对路径（如“当前工作目录”或 `references/`）和环境变量占位符。 |

## 本章实操清单

- [ ] 在新线程里运行一次 `$skill-installer` 浏览官方精选技能清单，确认哪些现成能力可以直接拿来用。
- [ ] 从你日常高频重复任务里挑 1 件最稳定、步骤最清楚的，用 `$skill-creator` 写出你的第一个专属 `SKILL.md`。
- [ ] 检查这个 `SKILL.md` 的 `description`，确保同时写明了 **“何时触发”** 和 **“何时不要触发”**。
- [ ] 新开一个线程，分别做一次正向调用测试和一次负向防误触测试，验证它真正稳稳跑通。
