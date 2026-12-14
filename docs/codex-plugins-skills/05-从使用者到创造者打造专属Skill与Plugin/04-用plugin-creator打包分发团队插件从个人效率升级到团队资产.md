---
title: "用 plugin-creator 打包分发团队插件：从个人效率升级到团队资产"
description: "全书收官实战：使用内置 plugin-creator 将已跑稳的 Skills、MCP 配置、脚本说明与 UI 元数据打包成标准化 Plugin 与团队私有 Marketplace，完整覆盖版本演进、国内弱网分发与上线安全审查清单。"
displayed_sidebar: codex-plugins-skillsSidebar
sidebar_position: 4
---

# 用 plugin-creator 打包分发团队插件：从个人效率升级到团队资产

走到这里，你已经完成了从“只会装插件的新手”到“能造 Skill 和专属 CLI 的创作者”的跃迁。

但如果你是一个技术负责人、产品主管、教研主理人，或者哪怕只是带 3 个人干活的小团队老板，很快会遇到最后一个甜蜜的烦恼：**你电脑里调教得炉火纯青的 3 个 Skill、1 套 MCP 配置和 1 个 CLI 使用规范，新同事入职时你得手把手帮他建目录、拷文件、改 `config.toml`，折腾两小时还不一定配对；下个月流程升级了，全团队又得挨个重新拷一遍。**

这时候，就到了第 1 部分讲过的第四阶终极形态——**用内置的 `$plugin-creator` 把成熟能力打包成标准化 Plugin，再挂进私有 Marketplace，让全团队一条命令一键安装、统一版本、持续复用！**

## 打包前先过“准生证”自查：真的该升成 Plugin 了吗？

重温黄金原则，**先在真实任务里把 Skill 跑稳至少 1~2 周，再打包成 Plugin**。满足以下任意两条，就是打包的绝佳时机：
- 同一个 Skill 已经有 2 位以上同事或你自己的多台电脑需要同步复用；
- 一套业务闭环需要打包交付**多个相互配合的 Skills**（例如：审核 Skill + 发布 Skill + 复盘 Skill）；
- 需要把 **MCP Server 配置、展示名、图标、默认提示词和团队文档** 一起开箱即用发给大家。

## 解剖一个标准团队插件与私有 Marketplace 的目录结构

用 `$plugin-creator` 生成出来的结构非常清晰透明，没有任何黑魔法：

```text
team-marketplace/                        <── 团队私有插件市场仓库（支持 Git 或弱网 Zip 分发）
├── marketplace.json (或市场索引配置)     <── 列出本市场包含的所有插件入口
└── plugins/
    └── docs-maintainer/                 <── 单个插件根目录
        ├── .codex-plugin/
        │   └── plugin.json              <── 插件核心清单（manifest 名、版本、展示名、技能入口）
        ├── skills/                      <── 插件内置的一个或多个 Skill
        │   ├── docs-review/
        │   │   ├── SKILL.md
        │   │   ├── references/
        │   │   └── scripts/
        │   └── docs-release/
        │       └── SKILL.md
        ├── README.md                    <── 同事 3 分钟上手指南（含适用场景、禁区与验收）
        └── .mcp.json (可选)             <── 随插件一起打包的 MCP 服务配置（零明文密钥）
```

### `.codex-plugin/plugin.json` 核心字段速览

| 核心字段 | 含义与填写规范 | 示例 |
| --- | --- | --- |
| **`name`** | 插件 manifest 唯一标识（小写连字符，命令行 `@` 前面用它） | `"docs-maintainer"` |
| **`version`** | 语义化版本号（每次发布更新必须递增，方便排查版本） | `"1.0.0"` |
| **`description`** | 一句话讲清插件解决什么核心问题 | `"团队文档站审查、MDX 校验与发版工具包"` |
| **`skills`** | 指向插件内部 `skills/` 技能目录列表 | `["skills/docs-review", "skills/docs-release"]` |
| **`interface.displayName`** | 桌面端界面展示的友好名称（可带空格与大写） | `"Docs Maintainer"` |

## 手把手实战：用 `$plugin-creator` 一键打包并生成本地 Marketplace

假设你本机 `~/.agents/skills/docs-maintainer` 已经打磨得非常顺手，现在要把它打包成一个可分发插件并生成私有 Marketplace，直接把下面这张任务卡发给 **`$plugin-creator`**：

```text
$plugin-creator
我已经把本地的 `docs-maintainer` 技能在真实项目里稳定跑通了两周，现在准备升级成团队可分发的标准插件：

1. 将现有的 `docs-maintainer` 技能打包成一个插件，manifest 名为 `docs-maintainer`，展示名 `Docs Maintainer`，初始版本 `1.0.0`，默认输出到 `~/plugins/team-marketplace/` 目录；
2. 同时为该目录生成合规的本地 Marketplace 索引结构，方便我和同事直接通过 `codex plugin marketplace add` 本地目录或 Git 仓库安装；
3. 自动生成一份面向新同事的 `README.md`，必须写清楚：前置环境要求、Mac/Windows 安装命令、日常最常用的 3 条示例提示词、绝对禁止的操作红线，以及升级版本的方法；
4. 打包前帮我做一次彻底脱敏扫描，确认里面不包含任何个人路径（如 `/Users/...`）、API Key、Cookie 或公司内部机密数据。
```

## 同事零阻力上手：在线 Git 与国内弱网 Zip 双分发方案

打包完成后，你立刻可以在自己电脑验收，再按团队实际网络情况选最顺滑的分发方式给同事：

```bash
# 方式 A：本机自测或同事通过内网 Git 仓库安装（Windows 遇脚本拦截改用 codex.cmd）
codex plugin marketplace add "$HOME/plugins/team-marketplace"
codex plugin marketplace list
codex plugin add docs-maintainer@team-marketplace
codex plugin list
```

如果团队在内网办公、或跨城远程协作且 Git/GitHub 连接不稳，**直接把 `team-marketplace/` 打成 Zip 发到飞书/企业微信群**，让同事按第 2 部分第 2 节学过的“解压到固定目录 → `codex plugin marketplace add 本地目录` → `codex plugin add docs-maintainer@team-marketplace`”三行命令即可 2 分钟装齐，完全不挑网络！

## 团队插件发布前必过“6 项安全与运维审查清单”

个人自用可以随性，**一旦发给整个团队安装，你就要对团队的数据安全和体验负责**。每次发新版本前，严格核对这 6 项：

| 审查维度 | 必须通过的硬标准 |
| --- | --- |
| **1. 零硬编码敏感信息** | 源码、Skill、脚本与 MCP 配置里绝无任何 API Key、密码、内网 Cookie 或个人绝对路径 |
| **2. 只读优先与高危确认** | 插件内所有 Skill 涉及删除、外发、改生产配置、批量写入时，必须强制停下等人工确认 |
| **3. 语义化版本与更新日志** | 遵循 `主版本.次版本.修订号`（如 `1.0.0` → `1.1.0`），在 `CHANGELOG.md` 写明改了什么 |
| **4. 明确禁用场景** | 在 `README.md` 与 `SKILL.md` 里同时写明“适合干什么”和“绝对别拿它干什么” |
| **5. 跨平台兼容性实测** | 若团队混用 Mac 和 Windows，脚本避免写死 `bash` 独有命令，安装文档注明 `codex.cmd` 备选 |
| **6. 最小验收测试** | 每次升级发版前，至少在一个全新线程里跑通 1 次正向调用和 1 次 `codex doctor` 检查 |

## 高频翻车与 1 分钟急救表

| 常见翻车现象 | 背后真实原因 | 1 分钟急救做法 |
| --- | --- | --- |
| **打包时把原来 `~/.agents/skills/` 里的同名散装 Skill 忘了删，结果线程里出现两个一模一样的技能** | 全局散装 Skill 与新装 Plugin 自带 Skill 重名冲突 | 插件验收通过后，把旧的个人散装目录移走备份，统一从 Plugin 渠道维护升级。 |
| **同事跑完 `codex plugin add` 报错找不到插件** | `plugin.json` 里的 `name` 和发给同事的命令拼写不一致，或 Marketplace 索引没同步更新 | 核对 `.codex-plugin/plugin.json` 里的 `name` 字段与 `codex plugin marketplace list` 输出的真实市场名。 |
| **改了插件里的 `SKILL.md` 发新版，同事覆盖完文件却说还是旧行为** | 没递增版本号、没刷新 Marketplace 索引，或同事没重启 Codex 开新线程 | 养成发版顺手升级 `version` 的习惯，提醒同事更新目录后执行一次刷新并重启 Codex 开新线程。 |
| **把包含全公司机密业务规则的插件随手推到了 GitHub Public 公开仓库** | 建仓时没选 Private 私有权限 | 立即将仓库改为 Private 或彻底清理历史；团队业务插件一律走私有 Git 仓库或内网 Zip 分发。 |

## 本章实操清单（全书毕业通关）

- [ ] 选出你最成熟的一套个人 Skill（或“CLI + Skill”组合），用 `$plugin-creator` 打包成你的第一个标准 Plugin 与本地 Marketplace。
- [ ] 在本机用 `codex plugin marketplace add` 与 `codex plugin add` 亲手走通安装、新线程调用与 `codex plugin list` 验收。
- [ ] 对照“6 项安全与运维审查清单”做完脱敏与版本标注，把 Zip 包或私有仓库地址分享给 1 位同事或朋友实测装通。
- [ ] 恭喜你通关《Codex 插件、Skill 与 MCP 扩展实战》！从今天起，你不再只是 AI 工具的使用者，而是能够持续搭建、组合并分发数字员工能力的架构师与创造者。
