---
title: "官方插件市场与 Skill 标准安装管理命令速查"
description: "一页掌握 Codex 官方 Marketplace 与 Plugin 核心 CLI 命令、manifest 名与展示名的避坑要点、Skill 的三大来源目录，以及 $技能名 与 @插件名 的精准调用姿势。"
displayed_sidebar: codex-plugins-skillsSidebar
sidebar_position: 1
---

# 官方插件市场与 Skill 标准安装管理命令速查

搞懂生态地图之后，真正落到敲命令安装这一步，很多人还是会踩进三个小坑：不知道官方插件要去哪里找、把界面展示名直接敲进命令行结果报 `not found`、或者装完插件和 Skill 以后在旧对话窗口里死活找不到。

本章先给你一套**网络通畅时的标准官方命令速查手册**；如果你的电脑在中国大陆且访问 GitHub 经常超时、或者 Windows 报脚本拦截，看完本章的命名逻辑后，立刻接着看下一篇《中国大陆弱网稳装宝典》，直接抄本地 Zip 离线安装脚本就行。

![Codex CLI 插件浏览](https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/codex-docs/images-codex-plugins-cli_light.png)

## 一张图看懂 Marketplace、Plugin 与 Skill 的安装流向

```text
【插件路线：先添市场目录 -> 再装具体插件】
  GitHub / 本地目录 ──(marketplace add)──> 注册插件市场 (如 role-specific-plugins)
                                                    │
                                             (plugin add)
                                                    ▼
                                      安装具体插件 (如 product-design@role-specific-plugins)
                                                    │
                                                    ▼
                                      插件自带的 Skills & MCP 自动进入 Codex 能力池

【独立技能路线：直接放进对应目录】
  1. 系统内置技能      ──> Codex 自带（skill-creator / plugin-creator / openai-docs 等）
  2. 用户全局技能      ──> Mac: ~/.agents/skills/技能名/SKILL.md
                           Win: C:\Users\你的用户名\.agents\skills\技能名\SKILL.md
  3. 当前项目专属技能  ──> 项目根目录/.agents/skills/技能名/SKILL.md
```

记住这个底层逻辑：**插件走“市场 + 安装命令”，独立技能走“目录投放”，两类能力装完后都要“重启 Codex 或新开一个线程”才会刷新生效。**

## 官方 Plugin 与 Marketplace 标准命令速查表

在终端（Mac 用 Terminal，Windows 用 PowerShell；如遇 `codex.ps1` 拦截把 `codex` 换成 `codex.cmd`）执行以下高频命令：

```bash
# 1. 先检查 CLI 版本与当前本机已有的市场和插件
codex --version
codex plugin marketplace list
codex plugin list

# 2. 添加 OpenAI 官方 role-specific 插件市场（网络可直连 GitHub 时）
codex plugin marketplace add openai/role-specific-plugins --ref main

# 3. 按 "manifest名@marketplace名" 安装具体插件
codex plugin add product-design@role-specific-plugins
codex plugin add data-analytics@role-specific-plugins

# 4. 后续需要拉取官方市场最新版插件清单时执行升级
codex plugin marketplace upgrade
```

| 常用命令 | 作用说明 | 什么时候最常用 |
| --- | --- | --- |
| `codex plugin marketplace list` | 列出本机已注册的插件市场名称与来源 | 装插件前核对 `@` 后面的市场名 |
| `codex plugin marketplace add 来源` | 添加 GitHub 仓库或本地目录为插件市场 | 首次接入官方 `role-specific-plugins` 或团队私有市场 |
| `codex plugin marketplace upgrade` | 升级已添加的远程插件市场 | 定期获取插件更新（离线 Zip 模式见下一章） |
| `codex plugin list` | 查看所有可用与已安装插件及 `enabled` 状态 | 核对插件 manifest 名、确认是否安装并启用 |
| `codex plugin add 插件名@市场名` | 从指定市场安装并启用插件 | 安装岗位插件、办公/开发扩展包 |

## 最容易踩的坑：Manifest 名 vs 界面展示名

执行 `codex plugin add` 时，格式严格固定为：

```text
插件manifest名@marketplace名
```

很多新手看着桌面端 UI 写着漂亮的英文标题 `Product Design` 或 `Data Analytics`，就直接敲 `codex plugin add "Product Design"`，结果必定报错。记住对照关系：

| 界面展示名（Display Name，别往命令里敲） | 真实 Manifest 名（命令行用这个） | 完整安装标识示例 |
| --- | --- | --- |
| Product Design | `product-design` | `product-design@role-specific-plugins` |
| Data Analytics | `data-analytics` | `data-analytics@role-specific-plugins` |
| Sales | `sales` | `sales@role-specific-plugins` |
| Financial Markets | `financial-markets` | `financial-markets@role-specific-plugins` |

装完后立刻跑一次 `codex plugin list`，只要输出里出现类似 `product-design@role-specific-plugins installed, enabled`，就代表真正就位了。

## Skill 的三大来源与优先级

很多同学装完插件后纳闷：“我的电脑里到底一共有哪些技能？它们分别藏在哪？”其实 Codex 能识别的 Skill 全部来自这三个地方：

1. **系统内置技能（System Built-in）**：随 Codex 一起自带，比如 `skill-creator`、`plugin-creator`、`skill-installer`、`openai-docs`，不用额外装就能直接用。
2. **插件自带技能（Plugin-Bundled）**：只要插件处于 `installed, enabled` 状态，它目录里打包的 `skills/` 会自动出现在你的技能池里。
3. **本地目录技能（User / Project）**：
   - **用户全局目录**（`~/.agents/skills/`）：你跨项目都要用的个人王牌技能放这里；
   - **项目仓库目录**（`.agents/skills/`）：只给当前这一个代码库或项目团队用的专属技能放这里，随 Git 一起同步。

## 装完怎么用？`$技能名`、`@插件` 与自动触发对比

| 调用姿势 | 示例写法 | 适用时机 | 推荐指数 |
| --- | --- | --- | --- |
| **显式点名 Skill** | `$openai-docs 请帮我核对最新 Responses API 参数` | 你明确知道要用哪个 SOP 流程，想 100% 精准触发 | ★★★★★（最稳） |
| **显式点名 Plugin** | `@Product Design 请审查这个设置页的交互层级` | 调用完整岗位/连接器插件或桌面端快捷唤起 | ★★★★☆ |
| **自然语言自动触发** | “帮我把这个本地项目部署到 Vercel 预览环境” | `SKILL.md` 的 `description` 写得足够精准时，Codex 会自动匹配 | ★★★☆☆（复杂任务建议显式点名） |

## 装完立刻验证的中文体检任务卡

新装完插件或放好本地 Skill 后，**先新开一个对话线程**，把下面这段任务卡发给 Codex 做一次无害冒烟测试：

```text
我刚刚新安装了一批插件/技能，现在只做“可用性体检”，不要修改我电脑上的任何文件，也不要发送外部请求：

1. 请告诉我当前线程里你能够识别到哪些与【填写刚装的名字，例如：product-design 或 my-skill】相关的插件与技能；
2. 简要复述该技能或插件的触发条件和核心步骤；
3. 如果涉及外部 App 连接器或 MCP，告诉我当前是否已完成授权/连通，缺哪一步。
```

## 高频翻车与 1 分钟急救表

| 常见翻车现象 | 背后真实原因 | 1 分钟急救做法 |
| --- | --- | --- |
| **命令行刚提示安装成功，回到刚才聊天的窗口喊 `$技能名` 却说找不到** | 旧线程在启动时已经固定了技能快照，不会热加载 | 重启 Codex App 或直接新建一个全新线程，再重新测试调用。 |
| **`codex plugin add` 报错 `plugin was not found in marketplace`** | 市场没添成功，或把展示名错当成了 manifest 名 | 先运行 `codex plugin marketplace list` 和 `codex plugin list`，复制准确的 `manifest名@市场名`。 |
| **执行 `marketplace add openai/role-specific-plugins` 一直转圈超时** | 国内网络访问 GitHub 不稳或本机没装 Git | 不要死等重试！直接翻到下一章《中国大陆弱网稳装宝典》，用本地 Zip 离线 2 分钟装完。 |
| **同时装了 15 个相似功能的 Skill，结果 Codex 每次都挑错流程** | 技能装得太杂且描述高度重叠 | 遵循管理铁律：**不确定是否真用得到就先别装**；用不到的插件先在配置里停用或卸载。 |

## 本章实操清单

- [ ] 在终端执行 `codex --version`、`codex plugin marketplace list` 与 `codex plugin list`，摸清你电脑当前的“家底”。
- [ ] 在新线程里试用一次系统自带技能（例如输入 `$openai-docs 请解释 Codex Skill 的目录结构`），熟悉 `$技能名` 的触发手感。
- [ ] 检查你的 `~/.agents/skills/` 目录是否已经创建，知道全局技能与项目 `.agents/skills/` 的存放区别。
- [ ] 如果执行官方 `marketplace add` 遇到超时或 Git 缺失，立刻进入下一章直接跑弱网离线 Zip 安装流程。
