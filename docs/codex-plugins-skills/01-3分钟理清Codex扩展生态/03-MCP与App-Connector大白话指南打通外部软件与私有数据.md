---
title: "MCP 与 App Connector 大白话指南：打通外部软件与私有数据"
description: "彻底分清 MCP（外部工具协议接口）与 App Connector（第三方账号 OAuth 授权连接）的适用边界，理解 Plugin 如何优雅打包 MCP，并掌握接入前的安全选型策略。"
displayed_sidebar: codex-plugins-skillsSidebar
sidebar_position: 3
---

# MCP 与 App Connector 大白话指南：打通外部软件与私有数据

只靠读写本地文件，Codex 已经能干掉一大半机械活；但真正让你惊呼“它好像接管了我的整个办公桌”的时刻，一定是它开始**跨越本机硬盘，直接读取外部实时信息与协作软件**的时候。

比如：让它不再凭半年前的过时记忆胡编 API 参数，而是实时查官方最新文档；让它直接读取 Figma 设计稿里的字号、圆角和截图；或者让它帮你扫一眼今天早上 Gmail 里的客户未读邮件和 Slack 频道里的紧急讨论，整理出一份带优先级的行动清单。

实现“连接外部世界”的两大通道，就是 **MCP（Model Context Protocol）** 和 **App Connector（应用连接器）**。很多人老把它们混为一谈，其实两者的定位非常清晰：**MCP 解决的是“插工具”的问题，App Connector 解决的是“借账号权限”的问题。**

![插件调用示意](https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/codex-docs/images-codex-plugins-plugin-github-invoke.png)

## 一张图看懂 MCP 与 App Connector 的连接路径

```text
                       ┌─────────────────────────────┐
                       │         Codex 大脑          │
                       │ （思考步骤、决定调用什么能力）│
                       └───────┬─────────────┬───────┘
                               │             │
        ┌──────────────────────▼──┐       ┌──▼─────────────────────────┐
        │   通道 A：MCP 工具协议   │       │  通道 B：App Connector 授权 │
        │  （像给电脑插 USB 外设）  │       │ （像给助理发一张限时门禁卡） │
        └───────────┬─────────────┘       └──────────────┬─────────────┘
                    │                                    │
       ┌────────────┴────────────┐                       ▼
       ▼                         ▼             通过官方 OAuth 登录授权
 [本地 stdio 进程]         [远程 HTTP 服务]     直接读取你的私人/团队应用数据：
 - Playwright 浏览器       - OpenAI Docs 文档   - Gmail（邮件搜索与草拟）
 - 本地 SQLite/数据库      - Context7 技术文档  - Google Drive（团队文档）
 - 企业内部脚本封装        - Figma / GitHub     - Slack / Notion / Zoom
```

看懂这张图，你就能秒懂两个现实问题：
- 为什么有些工具需要你在本机跑一个命令或配一段 URL？那是 **MCP Server**（要么作为本机子进程 `stdio` 启动，要么通过 `HTTP` 地址通信）。
- 为什么明明装好了 Gmail 或 Google Drive 插件，Codex 却提示读不到邮件？因为那是 **App Connector**，装插件只代表装了说明书和入口，你还没走完官方登录授权流程，门禁卡还没刷通。

## MCP vs App Connector 深度对比表

| 对比维度 | MCP（Model Context Protocol） | App Connector（应用连接器） |
| --- | --- | --- |
| **大白话角色** | 标准化工具接口（USB-C 扩展坞） | 第三方云端应用授权通道（OAuth 门禁卡） |
| **解决的核心问题** | 让 Codex 能“调用工具”和“读取外部技术上下文” | 让 Codex 在授权范围内访问你或团队的“私有账号数据” |
| **常见运行形态** | 本机 `stdio` 子进程，或远程 `HTTP / Streamable HTTP` 服务 | 在 ChatGPT / Codex 账号设置中点击连接并完成 OAuth 授权 |
| **高频典型代表** | OpenAI Docs MCP、Figma MCP、Playwright、GitHub、企业内部数据库 | Gmail、Google Drive、Slack、Notion、Zoom、Airtable |
| **权限精细控制** | 可在 `config.toml` 按具体工具名配置白名单（先只读、后开放写） | 受 OAuth 授权范围与企业工作区管理员策略双重约束 |
| **中国大陆网络敏感度** | 本地 `stdio` MCP 完全不惧弱网；境外 HTTP MCP 需视网络连通性 | 海外 SaaS（如 Google / Slack）强依赖稳定 OAuth 回调网络 |

## 为什么说 Plugin 是分发 MCP 的最佳搭档？

在早期用 MCP 时，最劝退普通用户的一步就是**手动改配置文件**：你得自己去查某个 MCP Server 的启动命令、参数、环境变量，小心翼翼地拼进 `~/.codex/config.toml`，漏一个引号就会报错。

一个最典型的本机 `config.toml` MCP 配置片段长这样（注意所有密钥都应该通过环境变量引用，绝不硬编码）：

```toml
# 示例：在 ~/.codex/config.toml 中挂载一个文档类或工具类 MCP
[mcp_servers.docs_helper]
command = "npx"
args = ["-y", "@example/docs-mcp-server"]

# 远程 HTTP 形态示例（只读文档或内部服务）
[mcp_servers.internal_wiki]
url = "https://wiki-mcp.internal.example.com/mcp"
```

而 Codex 的 **Plugin 可以把 MCP Server 配置直接打包在里面**：
- 你安装插件后，插件自带的 MCP 映射与配套 Skill 会一起就位，免去手工抄配置的烦恼；
- 团队负责人写好一个内部系统 MCP（比如查工单、查订单状态），打包成团队 Plugin 后，新同事只需要一条安装命令就能立刻用上；
- **重要提醒**：即便 MCP 是由插件打包带进来的，它依然受你本机 `config.toml` 的开关、审批策略和工具白名单约束——插件永远不会偷偷绕过你的安全底线。

## 五大场景选型速查：该接哪一种外部能力？

不要为了酷而乱接一堆外部服务，对照你手头的真实场景，按下面这张表对号入座：

| 你想让 Codex 干什么 | 首选扩展方案 | 避坑提醒 |
| --- | --- | --- |
| **查最新 API / SDK / 框架文档** | 文档类 MCP（如 OpenAI Docs、Context7） | 别再让大模型靠训练记忆瞎猜参数，优先联网查官方文档 |
| **打开页面点击、填表、截图验收** | Browser 插件 / Playwright Skill / Chrome 插件 | 本地开发优先用 Browser 或 Playwright，别轻易暴露日常登录态 |
| **把设计稿精准还原成前端代码** | Figma MCP + `figma-implement-design` Skill | 给具体单个页面或组件 Node 链接，别一股脑丢整份超大设计稿 |
| **汇总私人邮件、云文档、群聊待办** | 官方 App Connector（Gmail / Drive / Slack / Zoom） | **严禁把个人密码、Cookie 或 API Key 直接粘进对话框** |
| **读写公司内部 ERP / 后台 / 数据库** | 自建只读优先的内部 MCP 或 CLI，再打包成团队 Plugin | 默认只开放查询类接口，任何修改/删除必须加人工审批确认 |

## 接入前必跑的“权限体检”中文任务卡

准备给 Codex 接一个新的 MCP 或开启某个外部 App Connector 前，把下面这张任务卡发给它，先让它替你把风险和配置理清楚：

```text
我准备在 Codex 里接入【填写目标服务，例如：Figma MCP / Gmail 连接器】，用来完成【填写你的真实任务，例如：读取设计稿变量并生成前端组件】。

在你真正修改我的 config.toml 或执行任何外部读写之前，请先帮我做一次“接入安全评估”：
1. 说明这个场景应该走本地 stdio MCP、远程 HTTP MCP，还是官方 App Connector；
2. 列出它通常会暴露哪些“只读工具”和哪些“写入/发送类高危工具”；
3. 告诉我第一阶段只保留哪些只读权限就足够完成我的任务；
4. 给出需要的环境变量名（绝对不要让我把密钥明文发在聊天框里）以及验证连通性的最短命令。
```

## 高频翻车与 1 分钟急救表

| 常见翻车现象 | 背后真实原因 | 1 分钟急救做法 |
| --- | --- | --- |
| **装完 Gmail / Slack / Drive 插件后一调用就报错，反复重装插件也没用** | 没完成 OAuth 授权，或国内弱网导致 OAuth 回调失败 | 停止重装插件！去 Codex / ChatGPT 的应用连接设置里检查授权状态与网络连通性；弱网环境下可改用本地导出文件协作（详见第 3 部分第 5 节）。 |
| **配好本地 MCP 后，Codex 完全看不到它提供的工具** | MCP 启动命令依赖的 Node / Python / Token 缺失，或进程启动即崩溃 | 在终端手动单独跑一遍 MCP 的启动命令看报错信息，并用 `codex doctor` 检查环境状态。 |
| **只是想查一个公开开源文档，却让 Codex 绕道去搜自己私人账号里的 Drive** | 没区分公开资料与私有数据边界，平白增加隐私暴露面 | 公开技术资料永远优先用文档 MCP 或直接给公开 URL，私人账号连接器仅用于真正私有的内部信息。 |
| **让带写权限的 MCP 或连接器直接“帮我回复邮件 / 改线上配置”，结果发错对象** | 把“读取+草拟”和“直接发送/写入”混在了一起 | 永远把规则写死：**“只读取并输出草稿或变更计划，任何发送、修改、删除动作必须停下来等我确认。”** |

## 本章实操清单

- [ ] 记牢核心分工：**MCP 是接工具（本地进程/HTTP 服务），App Connector 是接账号数据（OAuth 授权）。**
- [ ] 盘点你日常最常跨软件搬运的 2 类信息（例如：设计稿到代码、邮件到待办、文档到网页），标出它们分别对应 MCP 还是 App Connector。
- [ ] 检查自己电脑上是否曾经把 API Key 写死在提示词模板里，如果有，立刻清理并改用环境变量管理。
- [ ] 准备好进入第 2 部分，开始用标准命令和中国大陆专属弱网 Zip 方案，把官方插件与技能稳稳装进电脑。
