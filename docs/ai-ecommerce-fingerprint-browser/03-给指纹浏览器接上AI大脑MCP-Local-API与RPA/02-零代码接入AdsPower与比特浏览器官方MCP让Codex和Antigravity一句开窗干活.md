---
title: "零代码接入 AdsPower 与比特浏览器官方 MCP：让 Codex 和 Antigravity 一句开窗干活"
description: "手把手带零基础运营 5 分钟开启 AdsPower 官方 MCP Server 与比特浏览器 7.1.5+ 原生 Local API MCP Server，配好 Codex/Claude/Antigravity 配置文件，完成第一句零风险开窗巡检握手测试。"
displayed_sidebar: ai-ecommerce-fingerprint-browserSidebar
sidebar_position: 2
---

# 零代码接入 AdsPower 与比特浏览器官方 MCP：让 Codex 和 Antigravity 一句开窗干活

到了整本小册最令人兴奋的实操时刻！很多零代码电商运营以前一听说“接 API”“配 MCP”，脑子里立刻浮现黑底绿字的程序员屏幕，吓得直接打退堂鼓。其实在 2026 年，AdsPower 官方已经推出了开箱即用的 TypeScript/Playwright **AdsPower MCP Server**，而 **比特浏览器（BitBrowser）从 7.1.5 版本起更是原生内置了 Local API MCP Server**。你根本不用写一行代码，整个对接过程就像给微信添一个常用联系人：打开软件里的开关 -> 复制两段配置 -> 贴进 Codex / Claude / Cursor / Antigravity -> 说一句人话让它开窗！

这一章我们把 **AdsPower** 和 **比特浏览器** 两条最主流的零代码接入路线全部摊开讲透，跟着走完，5 分钟内你就能亲眼看到 AI 听懂你的中文命令，精准唤醒指定的独立指纹窗口干活。

## 一张图看懂：5 分钟打通 AI Agent 与指纹浏览器的完整握手流程

无论你用哪款 AI 客户端，接入的 5 个标准步骤完全一模一样，按顺序打勾绝不迷路：

```mermaid
flowchart LR
    A["1. 启动指纹浏览器客户端并登录"] --> B["2. 开启 Local API 获取本机端口与 Key"]
    B --> C["3. 将 MCP JSON 配置贴入 AI 客户端"]
    C --> D["4. 重启 Codex / Antigravity 识别工具"]
    D --> E["5. 发一句只读测试指令验证开窗与关窗"]
```

## 路线 A：零代码接入 AdsPower 官方 MCP Server

AdsPower 的官方生态非常成熟，支持让 Codex、Claude、Cursor、Antigravity 等 Agent 直接管理分组、创建或启动指定隔离环境，并通过 CDP 自动挂载 Playwright 读取和填写页面：

1. **开启 AdsPower Local API**：打开电脑上的 AdsPower 客户端并保持登录状态（注意客户端不能退出，否则本地接口无法响应）。进入左侧导航的 **“自动化 -> API”**，确认接口状态为已开启，记下屏幕上显示的本机地址（默认通常为 `http://127.0.0.1:50325`，以你客户端实际显示为准），如果开启了接口密钥保护，顺手复制你的本地 `API Key`（下文配置中用 `YOUR_ADSPOWER_API_KEY` 占位，切勿泄露给他人）。
2. **确认本机已有 Node.js 环境**：在电脑终端输入 `node -v`，只要能看到版本号（如 `v20.x` 或 `v22.x`）就可以直接一键拉起官方 MCP；如果提示未安装，先去 Node.js 官网点“下一步”装好 LTS 稳定版（详见 [AI Agent 零基础环境搭建指南](/docs/agent-foundation-setup/intro/)）。
3. **粘贴 AdsPower MCP 配置到你的 AI 客户端**：打开 Codex、Antigravity、Claude 或 Cursor 的 MCP 配置文件（例如 `mcp_config.json` 或客户端里的“MCP Servers 设置页”），把下面这段模板复制进去，并把端口与占位密钥替换成你本机实际值：

```json
{
  "mcpServers": {
    "adspower-local-api": {
      "command": "npx",
      "args": ["-y", "local-api-mcp-typescript"],
      "env": {
        "ADSPOWER_API_URL": "http://127.0.0.1:50325",
        "ADSPOWER_API_KEY": "YOUR_ADSPOWER_API_KEY"
      }
    }
  }
}
```

> **贴心提醒**：请对照 AdsPower 官方 GitHub / 帮助中心最新包名与环境变量名核对（部分新版本支持传入 `PORT` 与 `API_KEY` 或直接通过官方桌面一键添加按钮导入）。配置保存后，**完全重启一次 AI 客户端**，在工具列表里看到 `start-browser`、`get-browser-list` 等工具名就代表握手成功了！

## 路线 B：零代码接入比特浏览器（BitBrowser 7.1.5+）原生 MCP Server

如果你用的是性价比极高的**比特浏览器**，对接甚至更省事：

1. **升级到 7.1.5 及以上版本**：打开比特浏览器右上角检查更新，确保版本号大于等于 `7.1.5`（该版本起原生内置了官方 Local API MCP Server 能力）。
2. **开启本机 Local API 与 MCP 开关**：在比特浏览器左侧菜单进入 **“API / 自动化设置”**，确认本地服务已运行（默认本地端口通常为 `http://127.0.0.1:54345`，如开启鉴权则记下你的 `YOUR_BITBROWSER_API_KEY`），并打开客户端内建的 MCP 服务入口，查看官方给出的本机 MCP Endpoint 或命令行启动参数。
3. **贴入 AI 客户端 MCP 配置**：根据你的比特浏览器版本提供的接入方式（标准本机 SSE / Streamable HTTP 地址或官方 MCP 命令），将如下占位模板按客户端面板实际显示的地址填入你的 AI 工具配置中：

```json
{
  "mcpServers": {
    "bitbrowser-local-mcp": {
      "url": "http://127.0.0.1:54345/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_BITBROWSER_API_KEY"
      }
    }
  }
}
```

> **排坑小贴士**：不同小版本的比特浏览器 MCP 路径（例如 `/mcp` 或 `/sse`）与请求头字段名可能略有调整，直接点击客户端里“一键复制 MCP 配置”按钮最稳妥、零手打拼写错误。

## 第一句“零风险握手测试”：亲眼见证 AI 一句话开窗干活

配好并重启 Codex / Antigravity / Claude 后，**千万别第一句就让它去登你的主力亚马逊或抖店资金后台！** 复制下面这段经过严格安全限定的测试提示词卡，拿你在第 2 部分建好的公开调研环境（如 `RES-US-Public-Watch01`）做第一次试飞：

### 可直接复制：MCP 连通性与安全开窗首次验收提示词卡

```text
请使用我刚刚接入的指纹浏览器 MCP 工具（AdsPower 或 BitBrowser），按下面严格的只读安全规则完成一次连通性测试：

1. 先调用“查询分组与环境列表”工具，只列出名称中包含【Public-Watch】或分组属于【03-公开选品调研仓】的窗口，严禁触碰任何标记为“核心主店”的窗口；
2. 找到【RES-US-Public-Watch01】（如果名字不同，先停下来问我确认准确 ID，不要自己猜着打开）；
3. 启动该隔离窗口，通过 CDP / Playwright 打开一个公开的网络环境自检页或任意公开商品展示页，读取页面标题并告诉我当前窗口的代理出口国家是否正常；
4. 整个过程严禁输入任何账号密码、严禁点击任何提交或购买按钮；遇到任何验证码或安全弹窗立刻暂停汇报；
5. 汇报完毕后，调用“安全关闭浏览器窗口”工具把测试窗口平稳关掉，确保 Cookie 正常保存。
```

当你看到桌面突然自己弹出那个带专属编号的独立浏览器窗口、精准打开指定公开页面、读取信息汇总到对话框里，最后又乖乖把窗口关上——恭喜你，你已经正式跨越了 95% 传统电商团队的技术门槛！

## 合规与人工核验闸门

本机 MCP 配置涉及控制店铺隔离环境的钥匙，必须守住三条安全铁律：第一，所有 Local API 与 MCP 地址必须严格限定在 `127.0.0.1` 本机回环地址，绝不开放给局域网外网访问；第二，任何包含真实 `API_KEY` 的配置文件严禁截图发群、严禁上传到公开代码仓库；第三，每次跑完测试后务必确认 AI 调用了正常关闭窗口接口（而非强杀进程），保证云端 Cookie 平稳同步。

## 常见翻车急救表

| 翻车现场 | 真实病因 | 1 分钟急救招式 |
| --- | --- | --- |
| **AI 报错 `ECONNREFUSED 127.0.0.1:50325` 或连不上本地接口** | 指纹浏览器客户端没打开、没登录，或者本地端口号被修改过 | 先确认 AdsPower / 比特浏览器主程序处于已登录运行状态，打开其“API 设置”页面核对实际端口号是否与 JSON 里一致。 |
| **提示 `API 频率超限` 或 `当前套餐不支持 Local API`** | 免费体验版有较低的每秒请求限流，或高阶自动化接口需要基础付费档位 | 核对官方套餐说明，同时告诉 AI “每次开窗/查询之间间隔 2 秒，不要一秒并发请求十次”。 |
| **JSON 配置文件贴进去后 AI 客户端报错无法加载** | 漏写了一个英文逗号、多粘了一个中文双引号，或者最后一行多了一个尾巴逗号 | 把整段配置粘回 AI 对话框让它说“帮我检查这段 JSON 语法哪里错了并修正”，10 秒修好。 |
| **窗口弹出来了，但 Playwright 提示无法连接页面进行操作** | 只接通了“开关窗口”API，未启用官方带 Playwright/CDP 控制的 MCP 工具集 | 确认安装的 MCP Server 包含浏览器页面操作能力，或额外同时挂载官方 Playwright MCP 指向该窗口返回的 CDP 调试地址。 |

## 本章实操清单

趁热打铁，现在就用 10 分钟跑通你的第一句“AI 开窗命令”：

- [ ] 打开你选用的 AdsPower 或比特浏览器（7.1.5+），确认 Local API 已正常开启，记下本机端口号与密钥。
- [ ] 将对应的 MCP JSON 配置模板（替换真实本机端口和密钥）粘贴进 Codex / Antigravity / Claude 的 MCP 设置并重启客户端。
- [ ] 发送本章的“首次验收提示词卡”，在公开调研窗口上完整跑通“查询 -> 开窗 -> 只读检测 -> 平稳关窗”全流程。
