---
title: "Codex 插件、Skill 与 MCP 扩展实战 · 小册信息"
description: "面向想把 Codex 从单兵工具升级为全能数字工作台的实战者，覆盖扩展生态全景、国内弱网本地 Zip 稳装、权限边界与 7 步排障、办公/浏览器/设计/视频核心插件组合、高频王牌 Skill 实战，以及自建 Skill、CLI 与团队 Plugin 分发。"
sidebar_label: 小册信息
displayed_sidebar: codex-plugins-skillsSidebar
sidebar_position: 0
hide_table_of_contents: true
---

# Codex 插件、Skill 与 MCP 扩展实战

很多人把 Codex 装好之后，每天只用它干两件事：写几段代码，或者改改本地文件。

用到第三周，瓶颈就会立刻出现：每次做 PPT、审 PDF、整理 Excel、测网页、切 Figma、发部署，你都得把一大段要求从头再打一遍；想装官方插件或 Skill，命令一跑就卡在 GitHub 超时或 Windows 脚本拦截；好不容易装上十几个插件，却分不清什么时候用 `@插件`、什么时候用 `$技能`、什么时候该接 MCP，更不敢轻易放权让它碰真实浏览器和外部账号。

**裸机 Codex 只是一把瑞士军刀，装对 Plugin、Skill 和 MCP 的 Codex 才是一座自动化车间。** 真正的高手不是“插件装得最多的人”，而是懂得用最小成本组合能力、稳住国内网络环境、管住安全边界，并把自己的高频工作流沉淀成团队资产的人。

全书共 **5 个部分、18 篇高密度实战正文**，从零废话认知到企业级资产沉淀，完整打通 Codex 扩展生态：

1. **理清扩展生态（第 1 部分）**：一张全景地图彻底分清 Prompt、`AGENTS.md`、`config.toml`、Skill、Plugin、MCP 与 App Connector，掌握“先 Prompt 后 AGENTS.md 再 Skill 最后 Plugin”的黄金升级路径，不再被概念绕晕。
2. **国内零卡顿安装与安全管理（第 2 部分）**：掌握官方 Marketplace 与 Skill 标准管理命令，直接抄作业运行**中国大陆 Mac / Windows 本地 Zip 离线安装脚本**（解决无 VPN、`codex.ps1` 拦截、内置 `computer-use@openai-bundled` 校验等全部真坑），并建立 MCP 白名单与 7 步排障 SOP。
3. **必装核心插件按场景组合实战（第 3 部分）**：按 80/20 法则拆解三梯队选装清单，重点跑通浏览器与桌面三剑客（Browser / Chrome / Computer Use）、办公四件套（Documents / Spreadsheets / PDF / Presentations）、产品设计/数据分析/视频科研组合，以及 Gmail/Drive/Slack/Zoom/Airtable 协作连接器与国内替代工作流。
4. **王牌高频 Skill 组合拳实战（第 4 部分）**：把最能直接出成品的高频 Skill 串联起来——界面审美与出图（`ui-ux-pro-max` / `figma` / `figma-implement-design` / `imagegen`）、前端自动验收与官方查证（`playwright` / `openai-docs`）、音视频转写配音与一键云端部署（`transcribe` / `speech` / `cloudflare-deploy` / `vercel-deploy` / `netlify-deploy` / `render-deploy`）。
5. **从使用者到创造者（第 5 部分）**：不再只会装别人做的能力——手把手用 `skill-creator` 写出防误触发、可验证的高质量 `SKILL.md`，用 `cli-creator` 把重复脚本升级成稳定命令行工具，最后用 `plugin-creator` 打包成私有插件与团队 Marketplace，实现效率复利。

## 适合谁阅读

- **已经会用 Codex 基础对话，想把效率再拉升 5 倍的开发者与产品经理**：想系统打通浏览器验收、Figma 还原、文档表格交付、云端部署和官方文档实时查询。
- **卡在安装报错与国内网络环境的 Mac / Windows 用户**：不想折腾复杂代理，需要拿来就能跑通的本地 Zip 安装脚本、PowerShell 避坑命令与故障自查清单。
- **一人公司创作者与小团队负责人**：想把个人摸索出来的审核清单、发版流程、内容流水线封装成标准 Skill、CLI 和内部 Plugin，让整个团队一键安装复用。

## 推荐阅读路线

1. **还未完成 Codex 基础接入的新手**：建议先完成 [API 与客户端接入指南](/docs/integration/intro/)，或搭配 [Codex 精通实战](/docs/codex-mastery/intro/) 建立基础操作手感，再进入本小册扩展能力。
2. **国内网络装插件老是报错的读者**：先读第 1 部分前 2 篇建立概念，立刻直奔「第 2 部分第 2 节（中国大陆弱网稳装宝典）」复制对应系统的脚本，10 分钟把 `role-specific-plugins` 和本地 Skills 装稳。
3. **今天就要出活的业务与开发同学**：按「第 3 部分第 1 节（80/20 选装清单）」挑出你最急用的 3~5 个插件，直接看第 3、第 4 部分对应场景的任务卡并套用验收清单。
4. **想给团队沉淀标准化数字资产的负责人**：精读「第 2 部分第 3 节（权限边界与白名单）」和完整的「第 5 部分（Skill / CLI / Plugin 创造四部曲）」，把零散经验升级为可版本化分发的内部扩展库。
