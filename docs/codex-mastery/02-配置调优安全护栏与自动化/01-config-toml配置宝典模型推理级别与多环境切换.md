---
title: "config.toml 配置宝典：模型推理级别与多环境切换"
description: "一文吃透 Codex 全局与项目级 config.toml 配置优先级、model_reasoning_effort 推理级别调优、多环境 Profile 切换、项目信任机制与 HackStart Responses API 标准接入配置。"
displayed_sidebar: codex-masterySidebar
sidebar_position: 1
---

# config.toml 配置宝典：模型推理级别与多环境切换

用了一段时间 Codex 之后，你大概率会遇到三个越用越别扭的问题：
- 改个小文案也等它深思熟虑跑 1 分钟，既慢又费额度；可真遇到复杂架构重构时，又嫌它想得太浅、漏掉边界条件；
- 个人副业项目想走高性价比快模型，公司核心仓库想走高推理严审模式，每次都要手改配置文件，改来改去还把接口地址改报错；
- 刚拉下来一个陌生开源项目，担心它里面的项目配置偷偷改掉自己的默认安全设置。

解决所有这些痛点的总开关，就是 Codex 的核心配置文件 **`config.toml`**。花 5 分钟把它的**优先级金字塔、推理级别挡位、Profile 多环境切换与项目信任机制**彻底理清，你就能像开自动挡跑车一样，不同任务一键切挡。

## 一张图看懂配置生效优先级（谁说了算？）

Codex 允许在 4 个层级写配置，**越靠近当前这次运行的设置优先级越高**（下面的规则会覆盖上面的同名项）：

```text
优先级从低到高（后者覆盖前者）：

① 全局默认配置：~/.codex/config.toml（Windows 为 %userprofile%\.codex\config.toml）
        │  负责管你这台电脑上的通用接口地址（如 HackStart）、默认模型与基础安全边界
        ▼
② 项目级配置：  <项目根目录>/.codex/config.toml（仅在“已信任项目”中自动生效）
        │  负责管当前仓库专属的规则，例如特定上下文窗口、项目沙盒权限或专属推理级别
        ▼
③ Profile 档位：命令行加 -p <档位名> 或 --profile <档位名>
        │  在全局配置里预设好“极速档 / 深思档 / 审查档”，随时按需一键切换
        ▼
④ 单次临时覆盖：命令行加 -c / --config key=value
           只对这一次启动生效，不改任何文件，最适合临时试新模型或调推理级别
```

### 容易忽略的安全设计：项目信任机制（Trust Level）
当你打开一个从网上 `git clone` 下来的陌生代码仓库时，如果对方在仓库里藏了一份 `.codex/config.toml`，Codex **默认不会盲目执行里面的高危配置**，而是要求你先确认该项目是否处于 `trusted`（已信任）状态：
- **自己写的项目 / 公司内部可信仓库**：标记为 `trusted`，这样项目级 `.codex/config.toml` 与团队统一约定才会生效；
- **网上随便下载的陌生代码**：先保持**未信任（untrusted）**做只读体检，确认安全后再放权，彻底防住“恶意仓库配置投毒”。

## HackStart 标准 `config.toml` 多档位完整模板（直接复制即用）

无论你是用 Codex App 还是 Codex CLI，接入 HackStart 时都要死记一条铁律：**使用 Responses 协议时，`base_url` 必须填 `https://ip2.hackstart.org`，千万不要在末尾画蛇添足加上 `/v1`！**（完整的账号注册、API Key 创建与 CC Switch 一键导入流程可参考 [接入与配置指南](/docs/integration/intro/)。）

把下面这套兼顾“日常主力 + 极速省钱 + 深度攻坚”的多 Profile 模板写进 `~/.codex/config.toml`（模型名请以你 HackStart 控制台实际可见模型为准）：

```toml
# === 全局默认配置（兼顾日常质量与速度）===
model_provider = "OpenAI"
model = "gpt-5.5"
review_model = "gpt-5.5"
model_reasoning_effort = "medium"
disable_response_storage = true
network_access = "enabled"
model_context_window = 1000000
model_auto_compact_token_limit = 900000

# === HackStart Responses Provider 规范配置 ===
[model_providers.OpenAI]
name = "OpenAI"
base_url = "https://ip2.hackstart.org"   # 严禁写成 /v1
wire_api = "responses"
requires_openai_auth = true

# === Profile 1：极速档（改文案、查目录、轻量脚本，响应飞快省额度）===
[profiles.fast]
model = "gpt-5.5"
model_reasoning_effort = "low"

# === Profile 2：攻坚档（架构重构、疑难 Bug、安全审计，思考拉满）===
[profiles.deep]
model = "gpt-5.5"
model_reasoning_effort = "high"

# === Profile 3：只读严审档（专门用于接手陌生仓库与 PR 审查）===
[profiles.audit]
model = "gpt-5.5"
model_reasoning_effort = "high"
approval_policy = "on-request"
sandbox_mode = "read-only"

# === 已信任的本地主力项目（按实际路径替换）===
[projects."/Users/yourname/work/my-main-app"]
trust_level = "trusted"
```

## 选对 `model_reasoning_effort` 推理级别：别拿大炮打蚊子

很多人抱怨 Codex “慢”或“消耗额度快”，80% 是因为所有任务无脑挂着最高推理级别。把 `model_reasoning_effort` 当成汽车变速箱来换挡，体验立刻起飞：

| 推理级别 | 思考深度与速度 | 典型适用场景 | 成本与体感建议 |
| --- | --- | --- | --- |
| **`low`（轻快挡）** | 秒级响应，极省推理 Token | 改文案、补注释、简单格式转换、查文件目录、轻量样式微调 | 简单任务首选，别让它把 5 秒的事想成 1 分钟 |
| **`medium`（日常均衡挡）** | 速度与准确度平衡 | 80% 的日常功能开发、常规单测补齐、常规表格清洗与脚本编写 | **推荐设为全局默认值**，绝大多数活一把过 |
| **`high`（深度思考挡）** | 推理时间更长，边界考量极全 | 跨文件重构、定位偶发隐蔽 Bug、核心权限审查、复杂 PRD/财务分析 | 疑难杂症必开，一次想透反而比返工 5 轮更省钱 |
| **`xhigh`（极限攻坚挡）** | 耗时最长、开销最高（视模型支持） | 极其复杂的底层算法、全仓库架构升级方案评估 | 仅用于极少数高价值关键决策，日常慎作默认值 |

## 日常 3 招丝滑切换多环境（CLI 与 App 通用）

配好上面的 Profile 后，你在终端里可以随时按需“换挡”，完全不用反复编辑文件：

```bash
# 1. 日常启动（走默认 medium 均衡档）
codex

# 2. 临时改几句文案或做目录盘点（切极速档）
codex -p fast

# 3. 刚拉下来一个陌生仓库准备只读体检（切只读严审档）
codex -p audit

# 4. 不改任何配置文件，仅本次把推理级别临时拉到 high
codex -c model_reasoning_effort="high"
```

如果你需要给某个具体项目单独留一套团队共享配置，只需在该项目根目录新建 `.codex/config.toml`（注意只写非敏感项，**绝对不要把 `OPENAI_API_KEY` 写进项目目录或提交到 Git！**），然后把配置精简到只覆盖差异项即可。

## 配置调优高频翻车与 1 分钟急救表

| 常见翻车现象 | 背后真实原因 | 1 分钟急救做法 |
| --- | --- | --- |
| **启动报错 `404 Not Found` 或接口连不上** | 把 HackStart 的 `base_url` 习惯性写成了 `https://ip2.hackstart.org/v1` | 打开 `~/.codex/config.toml`，删掉末尾 `/v1`，保持 `base_url = "https://ip2.hackstart.org"` 与 `wire_api = "responses"`。 |
| **改完 `config.toml` 保存后，Codex App / CLI 看起来没生效** | 当前会话没重启，或配置文件里有中文引号、语法错误导致解析回退 | 彻底重启 Codex；在终端运行 `codex --version` 或开新线程测试，并确认全文件只用英文半角引号 `"`。 |
| **项目根目录放了 `.codex/config.toml`，但设置完全没起作用** | 该项目目录尚未被标记为 `trusted`（信任状态） | 在全局 `~/.codex/config.toml` 的 `[projects."完整绝对路径"]` 下设为 `trust_level = "trusted"` 后重启。 |
| **`auth.json` 和环境变量同时配了不同 Key，额度扣错账号** | 环境变量与 `~/.codex/auth.json` 发生优先级冲突 | 统一只保留一种凭据来源（推荐桌面与终端统一走 `~/.codex/auth.json`），并用 `echo $OPENAI_API_KEY` 核查终端是否残留旧环境变量。 |

## 本章实操清单

花 10 分钟把自己的 Codex 配置文件调教到位，后面整年都能省时省钱：

- [ ] 打开 `~/.codex/config.toml`（Windows 为 `%userprofile%\.codex\config.toml`），确认 `base_url` 为 `https://ip2.hackstart.org`（无 `/v1`）且 `wire_api = "responses"`。
- [ ] 在配置文件里加上 `fast`、`deep`、`audit` 三个常用 Profile 档位，并把全局默认 `model_reasoning_effort` 设为 `medium`。
- [ ] 在终端分别用 `codex -p fast` 和 `codex -p audit` 做一次快速启动测试，验证换挡流畅无报错。
- [ ] 核对自己的密钥只保存在 `~/.codex/auth.json` 或本机环境变量里，绝未写入任何项目 `.codex/config.toml` 中。
