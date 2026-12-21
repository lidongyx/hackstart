---
displayed_sidebar: ai-pptSidebar
sidebar_position: 2
description: 手把手带零基础读者启用 GitHub 行业标杆 anthropics/skills 官方 pptx 技能，实战完成从零制作原生 PPTX、精准修改单位模板与提取讲稿三大任务。
---

# 官方 pptx 技能生成与改稿

在 GitHub 上所有做 PPT 的开源技能里，**Anthropic 官方开源仓库 `anthropics/skills` 里的 `skills/pptx`** 是公认的行业标杆——几乎后来所有优秀的 PPT Skill 都借鉴了它的设计思想。

它最厉害的地方，是**两条腿走路都极稳**：
1. **从零新建**：底层调用 `PptxGenJS` 精准排布原生文本框、矢量形状、原生表格和原生数据图表；
2. **修改现有公司/学校模板**：直接解包 `.pptx` 底层结构（OOXML），先出缩略图网格看懂你的旧模板，再按原样式精准替换内容、增删页面、清理多余垃圾文件，最后跑 **LibreOffice + `pdftoppm` 截图视觉自检**。

这一章全程按“零编程基础也能照着点”的方式，带你完成安装和三大最实用场景的实战。

## 一、3 分钟把官方 `pptx` Skill 装进你的 AI 助手

因为 `SKILL.md` 是跨工具通用标准，不管你用的是 **Codex、Claude Code、Cursor** 还是 **TypingMind**，装法都非常简单（三选一即可）：

### 方法 1：通用一行命令安装（Codex / Claude Code / Cursor 通用，最省心）
直接把下面这句话发给你的 AI 助手，让它替你在终端里执行，或者你自己粘贴到终端回车：

```bash
npx skills i anthropics/skills/skills/pptx
```

### 方法 2：Claude Code 插件市场一键安装
如果你用的是 Claude Code，直接在输入框里敲下面两行斜杠命令：

```text
/plugin marketplace add anthropics/skills
/plugin install document-skills@anthropic-agent-skills
```

### 方法 3：懒人免记忆法——直接让你的 AI 助手帮你装好环境
如果你压根不想记任何命令，把下面这段话直接发给 Codex 或 Claude Code：

```text
请帮我从 GitHub 仓库 `anthropics/skills` 安装官方的 `pptx` 技能（`skills/pptx`）。
同时帮我检查本机是否已经安装了运行它需要的 Node.js / Python / LibreOffice / pdftoppm 环境；如果缺少视觉自检工具，请用大白话告诉我最简单的安装方法（或经我确认后帮我装好）。
```

> **为什么顺手检查 LibreOffice 和 `pdftoppm`？**
> 这两个都是 100% 免费的开源小软件。装上它们之后，AI 每次做好 `.pptx` 就能自己把幻灯片转成图片用眼睛检查有没有文字重叠！哪怕暂时没装，AI 也照样能生成 `.pptx`，只是少了一步自动看图质检（你自己在 PowerPoint 里打开看一眼就行）。

## 二、实战场景 1：从零生成一份“处处原生可编辑”的汇报 PPT

建一个干净的练习文件夹（比如桌面的 `ppt-demo`），把你的文字素材放进去（命名为 `notes.txt` 或直接粘贴在对话框里），发送下面这段指令：

```text
请使用 pptx 技能，帮我基于以下核心素材，在当前文件夹生成一份 10 页、16:9 宽屏的原生可编辑汇报文件 `q2-review.pptx`：

【粘贴你第 3 部分已经定稿的逐页大纲与真实数据】

设计要求：
1. 采用“麦肯锡经典蓝”极简风格：底色 #F8FAFC，主色 #1E3A8A，强调色 #0EA5E9，正文深灰 #1E293B。
2. 中文字体使用微软雅黑或思源黑体，正文不小于 14pt，四周留出清晰页边距，每页保留 30% 以上留白。
3. 严禁连续 3 页使用同一种版式，请交替使用核心数据大字卡片、左右分栏、双栏对比、步骤时间轴和原生表格/柱状图。
4. 把每页的口播要点写入 PPT 的演讲者备注栏（Notes）。
5. 生成完成后，请通过 LibreOffice 转成预览图做一次完整的视觉质检，确认无文字溢出、无元素遮挡后再交付。
```

**等 1–2 分钟**，打开桌面上生成的 `q2-review.pptx`：你会惊喜地发现，每一个标题、卡片、表格、柱状图和底下备注栏里的演讲稿，全都是**100% 原生可双击修改**的！

## 三、实战场景 2：严守单位/学校母版，把旧 PPT 改成新内容（职场王牌用法！）

这才是官方 `pptx` Skill 碾压几乎所有在线网站的地方！

假设单位发了一套去年的《年度工作总结模板.pptx》，要求今年必须一模一样保持校徽/公司 Logo、页眉线条和品牌色。你把 `old-template.pptx` 和你的新内容 `new-notes.md` 放进同一个文件夹，对 AI 说：

```text
请使用 pptx 技能，先读取并分析当前文件夹里的 `old-template.pptx`（生成缩略图网格查看每页版式，并提取现有文字结构）。

在确认完模板结构后，请完全保留原模板的封面样式、Logo、页脚、配色和字体规范，帮我基于 `new-notes.md` 制作新文件 `annual-summary.pptx`：
1. 根据每页内容挑选原模板里最匹配的页型进行克隆复用，不要从头胡乱重画新样式。
2. 严禁修改未涉及页面上的公司徽标与页脚声明。
3. 替换文字后请执行截图视觉自检，确保新中文文本没有超出原模板文本框边界。
```

## 四、实战场景 3：把别人发来的一堆旧 PPT 快速提取成笔记与讲稿

老师和职场人经常收到同行或前辈发来的一份 60 页 `.pptx` 课件或行业报告，想快速提炼重点、改写一版自己的课，或者检查里面所有的演讲者备注。

官方 `pptx` Skill 内置了文本与备注提取脚本（如 `scripts/slide_text.py`），你只需要说一句：

```text
请用 pptx 技能完整提取 `reference.pptx` 中每一页的标题、正文、表格数据和演讲者备注，整理成一份结构清晰的 Markdown 文档 `reference-notes.md`，并在末尾帮我总结这份 PPT 的逻辑亮点和可借鉴的版式结构。
```

10 秒钟，60 页 PPT 里的所有干货、表格数字和隐藏备注就干干净净整理成文档供你复用了！

## 五、使用官方 `pptx` Skill 必须记住的一个小提醒

官方 `pptx` Skill 文档里专门写了一句非常诚实的验收提示：**“因为 LibreOffice 和微软 PowerPoint 的文字渲染引擎有极其细微的差别，AI 用 LibreOffice 自检通过后，上台前还是建议自己在微软 PowerPoint 或 WPS 里快速翻看一遍。”**

重点扫一眼长标题有没有在微软 PowerPoint 里意外多折出一行，确认无误就可以放心交付啦！

## 本章实操清单

- [ ] 用上面三种方法之一，在你的 AI 助手中安装 `anthropics/skills` 的 `pptx` 技能。
- [ ] 拿一份你手头的旧模板 `.pptx` 做一次最小测试：先让 AI 提取文字、再让它基于模板改出 3 页新内容，亲眼感受原生模板复刻的精准度。
