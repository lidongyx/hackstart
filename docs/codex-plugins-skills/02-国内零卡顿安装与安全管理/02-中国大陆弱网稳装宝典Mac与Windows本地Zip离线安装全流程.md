---
title: "中国大陆弱网稳装宝典：Mac 与 Windows 本地 Zip 离线安装全流程"
description: "专为中国大陆无 VPN 或 GitHub 连接不稳的 Mac 与 Windows 用户打造：提供可直接复制运行的本地 Zip 离线安装脚本、Windows codex.cmd 避坑方案、~/.agents/skills 手动装技能与内置 computer-use@openai-bundled 检查全流程。"
displayed_sidebar: codex-plugins-skillsSidebar
sidebar_position: 2
---

# 中国大陆弱网稳装宝典：Mac 与 Windows 本地 Zip 离线安装全流程

这是整本小册**被转发和收藏次数最多的一篇救命手册**。

很多中国大陆的 Mac 和 Windows 用户，明明已经按 [API 与客户端接入指南](/docs/integration/intro/) 顺利登录了 Codex，一到装官方插件和技能就瞬间卡死：跑 `codex plugin marketplace add openai/role-specific-plugins --ref main` 一直转圈超时；或者电脑压根没装 Git 直接报 `program not found`；Windows 用户更惨，一敲 `codex` 就被 PowerShell 甩出一句 `codex.ps1 cannot be loaded`。

**弱网环境最忌讳反复硬刚命令行重试。** 真正零卡顿的稳装思路非常简单：**把远程仓库通过 `codeload.github.com` 打包成 Zip 拿到本地，解压到固定目录，再让 Codex 直接读取本地路径——全程不需要 Git，也不需要全局代理。**

## 弱网离线稳装总览图

```text
任意能下载的设备（手机 / 朋友电脑 / 浏览器 / 云服务器 / 下载镜像）
   │
   ▼ 下载官方压缩包
https://codeload.github.com/openai/role-specific-plugins/zip/refs/heads/main
   │
   ▼ 拷贝 role-specific-plugins-main.zip 到本机“下载”目录
   │
   ├──> 【Mac】解压到 ~/.codex/.tmp/role-specific-plugins
   │         └─> codex plugin marketplace add "$HOME/.codex/.tmp/role-specific-plugins"
   │
   └──> 【Windows】解压到 %USERPROFILE%\.codex\.tmp\role-specific-plugins
             └─> codex.cmd plugin marketplace add "$env:USERPROFILE\.codex\.tmp\role-specific-plugins"
   │
   ▼ 安装需要的官方插件 + 重启 Codex 开新线程验收
codex plugin add product-design@role-specific-plugins
```

## 第 1 步：确认 Codex CLI 可用（Windows 必看 `codex.cmd` 避坑）

先验证终端能正常调起 Codex。Mac 打开“终端”运行：

```bash
codex --version
codex plugin marketplace list
codex plugin list
```

Windows 打开 PowerShell，先临时补全 Node/npm 路径再检测：

```powershell
$env:Path = "C:\Program Files\nodejs;$env:APPDATA\npm;$env:Path"
codex --version
```

如果 Windows 弹出以下经典报错：

```text
codex.ps1 cannot be loaded because running scripts is disabled
```

这是因为 PowerShell 执行策略拦截了 npm 生成的 `codex.ps1`。**完全不需要去改系统危险策略**，直接改用 `codex.cmd` 即可秒解：

```powershell
codex.cmd --version
codex.cmd plugin marketplace list
codex.cmd plugin list
```

> 记住规则：在 Windows 下，只要 `codex` 被脚本策略拦截，后面所有命令把 `codex` 替换成 `codex.cmd` 就能畅通无阻。

## 第 2 步：下载官方插件包 Zip 并运行 Mac / Windows 稳装脚本

如果你的网络刚好能直连 GitHub，也可以直接运行官方在线命令（常见 manifest 名包括 `product-design`、`sales`、`data-analytics`、`financial-markets`）：

```bash
# 网络畅通时：Mac 用 codex，Windows 如受限替换为 codex.cmd
codex plugin marketplace add openai/role-specific-plugins --ref main
codex plugin add product-design@role-specific-plugins
```

如果上面命令超时、卡死或报缺少 Git，立刻切换到**本地 Zip 离线稳装方案**：先在任意能下载的设备打开以下直链，获取 `role-specific-plugins-main.zip` 并放入本机的“下载（Downloads）”目录：

```text
https://codeload.github.com/openai/role-specific-plugins/zip/refs/heads/main
```

### Mac 一键离线稳装脚本

确认 Zip 在 `~/Downloads/role-specific-plugins-main.zip`，在终端整段复制运行：

```bash
set -e

ZIP="$HOME/Downloads/role-specific-plugins-main.zip"
BASE="$HOME/.codex/.tmp/role-specific-plugins"
WORK="$HOME/.codex/.tmp/role-specific-plugins-extract"

rm -rf "$WORK" "$BASE"
mkdir -p "$WORK" "$(dirname "$BASE")"
unzip -q "$ZIP" -d "$WORK"

ROOT="$(find "$WORK" -maxdepth 1 -type d -name 'role-specific-plugins-*' | head -n 1)"
mv "$ROOT" "$BASE"

codex plugin marketplace add "$BASE"
codex plugin marketplace list
codex plugin add product-design@role-specific-plugins
```

如果电脑提示没有 `unzip`，直接双击 Zip 解压，把里面的 `role-specific-plugins-main` 文件夹改名拖到 `~/.codex/.tmp/role-specific-plugins`，然后运行 `codex plugin marketplace add "$HOME/.codex/.tmp/role-specific-plugins"` 和 `codex plugin add product-design@role-specific-plugins`。

### Windows PowerShell 一键离线稳装脚本

确认 Zip 在“下载”目录，在 PowerShell 整段复制运行：

```powershell
$ErrorActionPreference = "Stop"
$env:Path = "C:\Program Files\nodejs;$env:APPDATA\npm;$env:Path"

$zip = Join-Path $env:USERPROFILE "Downloads\role-specific-plugins-main.zip"
$base = Join-Path $env:USERPROFILE ".codex\.tmp\role-specific-plugins"
$extract = Join-Path $env:TEMP "role-specific-plugins-main-extract"

Remove-Item -LiteralPath $extract -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $base -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $extract | Out-Null
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $base) | Out-Null

tar.exe -xf $zip -C $extract

$root = Get-ChildItem -LiteralPath $extract -Directory | Select-Object -First 1
Move-Item -LiteralPath $root.FullName -Destination $base

codex.cmd plugin marketplace add $base
codex.cmd plugin marketplace list
codex.cmd plugin add product-design@role-specific-plugins
```

如果旧版 Windows 上 `tar.exe` 失败，右键 Zip 选“全部解压缩”，把解压出来的 `role-specific-plugins-main` 文件夹移到 `C:\Users\你的用户名\.codex\.tmp\role-specific-plugins`，再跑 `codex.cmd plugin marketplace add "$env:USERPROFILE\.codex\.tmp\role-specific-plugins"` 即可。

### 顺手装完其他官方岗位插件并验收

本地 Marketplace 注册成功后，装其他插件只需要换 manifest 名（Mac 用 `codex`，Windows 用 `codex.cmd`）：

```bash
codex plugin add data-analytics@role-specific-plugins
codex plugin add financial-markets@role-specific-plugins
codex plugin add sales@role-specific-plugins
codex plugin list
```

看到输出里出现 `product-design@role-specific-plugins installed, enabled` 这类字样，就大功告成了！重启 Codex App 或新开线程即可使用。

## 第 3 步：弱网手动安装独立 Skills（`~/.agents/skills/`）

除了插件自带的 Skills，网上分享的单独 Skill 仓库在弱网下同样走“下载 Zip → 解压 → 拷进本机目录”路线。确保目标子文件夹里**直接包含 `SKILL.md`**，然后拷进本机全局技能目录：

```bash
# Mac：拷入 ~/.agents/skills/
mkdir -p "$HOME/.agents/skills"
cp -R "/path/to/my-skill" "$HOME/.agents/skills/my-skill"
```

```powershell
# Windows：拷入 C:\Users\你的用户名\.agents\skills\
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.agents\skills" | Out-Null
Copy-Item -Recurse -Force "D:\Downloads\my-skill" "$env:USERPROFILE\.agents\skills\my-skill"
```

放完重启 Codex 或新开线程，就能用 `$my-skill` 直接呼叫。

## 第 4 步：核查 `computer-use@openai-bundled` 这类内置能力

像 **Computer Use** 这样的桌面控制能力，往往是随 Codex 桌面运行时内置提供的，**直接跑 `codex plugin add computer-use@openai-bundled` 经常会失败**。正确做法是直接核查配置和本地运行时：

```powershell
# Windows 1：检查 config.toml 是否已启用
Select-String -LiteralPath "$env:USERPROFILE\.codex\config.toml" `
  -Pattern 'computer-use@openai-bundled' -Context 1,1

# Windows 2：检查桌面端内置运行时文件是否存在
Get-ChildItem -LiteralPath "$env:LOCALAPPDATA\OpenAI\Codex\runtimes" `
  -Recurse -Filter "codex-computer-use.exe" -ErrorAction SilentlyContinue |
  Select-Object -First 5 FullName,Length,LastWriteTime
```

```bash
# Mac：检查 config.toml 是否包含启用配置
grep -n 'computer-use@openai-bundled' "$HOME/.codex/config.toml"
```

如果确认 Codex App 版本支持 Computer Use 但配置块缺失，可以谨慎在 `~/.codex/config.toml` 末尾**追加**（切勿覆盖整个文件）：

```toml
[plugins."computer-use@openai-bundled"]
enabled = true
```

若连运行时文件都不存在，优先更新或重装最新 Codex App，不要反复硬跑 `codex plugin add computer-use@openai-bundled`。

## 第 5 步：无 VPN 如何更新本地 Marketplace？

以后官方更新了插件，网络恢复时可直接执行 `codex plugin marketplace upgrade`（Windows 用 `codex.cmd`）。如果仍然处于无 VPN 弱网环境，更新方式非常干净：
1. 重新下载新版 `role-specific-plugins-main.zip`；
2. 解压并**原路径覆盖**掉旧的 `~/.codex/.tmp/role-specific-plugins`（保留同一个本地目录路径最省心）；
3. 再跑一遍 `codex plugin marketplace add 本地目录路径` 和 `codex plugin marketplace list` 刷新索引。

## 弱网安装高频报错与 1 分钟急救表

| 报错现象 | 背后真实原因 | 1 分钟急救做法 |
| --- | --- | --- |
| **`codex.ps1 cannot be loaded`** | Windows PowerShell 禁止运行 `.ps1` 脚本 | 把命令里的 `codex` 全换成 `codex.cmd`，一秒绕开策略拦截。 |
| **`failed to run git clone ... program not found`** | 本机没装 Git 或找不到 Git 路径 | 无需折腾装 Git，直接用本章第 2 步的本地 Zip 离线脚本。 |
| **`plugin was not found in marketplace`** | 市场没加成功，或 `manifest名@市场名` 拼错 | 跑 `codex plugin marketplace list` 与 `codex plugin list` 核对准确名称。 |
| **拷完 Skill 文件夹后新线程依然看不见** | 目录多套了一层，或 `SKILL.md` 缺少 YAML 头 | 检查路径必须为 `~/.agents/skills/技能名/SKILL.md`，文件顶部须有 `name` 和 `description`，然后重启 Codex。 |
| **Gmail / Drive / Slack 插件装好了却一直连不上** | 外部 App 需走 OAuth 账号授权，非安装损坏 | 弱网下无法靠重装解决 OAuth 失败，请改用第 3 部分第 5 节的本地导出替代流程。 |

## 本章实操清单

- [ ] 在终端跑通 `codex --version`（Windows 确认 `codex.cmd --version` 可用）。
- [ ] 通过 `codeload.github.com` 拿到 `role-specific-plugins-main.zip`，跑通对应系统的离线脚本并看到 `installed, enabled`。
- [ ] 在 `~/.agents/skills/`（或 Windows 对应目录）确认本地独立 Skill 的存放位置无误。
- [ ] 按本章第 4 步检查本机 `config.toml` 里的 `computer-use@openai-bundled` 配置与运行时状态。
