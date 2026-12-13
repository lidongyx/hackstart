---
displayed_sidebar: ai-workflowSidebar
sidebar_position: 3
description: "彻底告别“每天手动点运行”！零代码吃透 n8n 两大无人值守触发引擎——Schedule 定时触发器与 Webhook 事件监听，让工作流在早 8 点或收到新订单瞬间自动启动。"
---

# 定时触发与 Webhook：让工作流每天早 8 点或收到新订单时自动启动

搭完前面几条工作流，你可能已经尝到了 3 倍提效的甜头，但心里还有一丝遗憾：“每次还是得我自己记着点开网页、按一下【运行】按钮。万一哪天早上起晚了、出差在飞机上，或者半夜 11 点来了个大客户填单，工作流不就停摆了吗？”

真正的自动化，不是“你去伺候工具”，而是**让工具长出闹钟和耳朵，到了点自己醒、听到动静自己跑**。

在零代码工作流世界里，实现 7×24 小时无人值守自动启动，永远只需要掌握两个触发器：

1. **Schedule Trigger（定时闹钟）**：适合按时间节奏干的活——比如每天早 8 点抓竞品发早报、每周五下午 5 点汇总周报、每月 1 号自动发续费提醒。
2. **Webhook Trigger（实时门铃）**：适合“随来随办”的活——比如客户刚在金数据/飞书填完表、商城刚产生一笔新订单、客服系统刚进来一条工单，**1 秒之内自动响铃叫醒工作流干活**！

## 定时触发 vs Webhook：一表看懂何时用闹钟、何时按门铃

| 对比维度 | 定时触发（Schedule Trigger / Cron） | 事件触发（Webhook Trigger） |
| --- | --- | --- |
| **生活比喻** | 每天早上 8:00 准时响起的闹钟 | 门口快递员一按就响的智能门铃 |
| **启动时机** | 固定周期（每小时、每天、每周一、每月 1 日） | 外部软件发生某个动作的**当下瞬间** |
| **典型职场场景** | 行业热点早报、每日销售汇总、超期回款巡检、周报自动生成 | 新客户提交表单立刻出方案、新订单立刻审核发货、客诉立刻推飞书告警 |
| **数据从哪来** | 工作流醒来后，自己主动去“拉”（抓网页、查表格、读邮箱） | 外部软件按门铃时，顺手把数据以 JSON“塞”进门铃里 |
| **最大避坑点** | **时区错配！** 没设东八区，早 8 点会变成下午 4 点发早报 | **测试链接与正式链接搞混！** 忘切 Production URL 导致上线后彻底失灵 |

## 双触发实战架构：新订单秒级响应 + 每日早 8 点复盘早报

下面这两张图，几乎覆盖了你未来 95% 的全自动触发模式：

```text
【模式A：实时门铃（Webhook）—— 新订单进来 3 秒内自动入库+分流】
外部表单/商城/收银系统 ──(POST JSON数据)──► [Webhook 节点: /new-order]
                                                    │
                                                    ▼
                                      [校验节点: IF 校验密钥与订单号不为空]
                                                    │
                                        ┌───────────┴───────────┐
                                        ▼ (合法订单)             ▼ (非法/测试空包)
                             [AI 订单备注解析 + 写入表格]    [Respond: 返回 400 忽略]
                                        │
                                        ▼
                             [飞书推送订单卡片] + [Respond to Webhook: 返回 200 OK]


【模式B：定时闹钟（Schedule）—— 每天早 8:00 自动汇总昨日订单发早报】
[Schedule Trigger: 每天 08:00 (Asia/Shanghai)]
        │
        ▼
[拉取昨日订单数据] ──► [IF 判断数量是否 > 0] ──► [AI 生成 3 句经营洞察] ──► [发飞书早报群]
```

## 常用定时规则速查表（直接照填，不用背 Cron 语法）

在 n8n 的 `Schedule Trigger` 节点里，大多数常见周期都能直接用下拉菜单点出来；遇到复杂周期（比如“仅工作日早 8 点半”），选 `Custom (Cron)` 模式直接抄下表就行：

| 你想要的执行时间 | n8n 界面下拉配法（零代码） | Custom Cron 表达式（进阶精准写法） | 常见业务场景 |
| --- | --- | --- | --- |
| **每天早上 8:00** | Interval: `Days` → Hour: `8` → Minute: `0` | `0 8 * * *` | 每日全网热点早报、老板经营晨报 |
| **仅周一至周五 8:30** | 选 `Custom (Cron)` 填右侧表达式 | `30 8 * * 1-5` | 工作日早会提醒、客服排班巡检（周末不打扰同事！） |
| **每周五下午 17:00** | Interval: `Weeks` → Friday → `17:00` | `0 17 * * 5` | 团队周报汇总、本周未回款客户盘点 |
| **每隔 30 分钟巡检一次** | Interval: `Minutes` → `30` | `*/30 * * * *` | 监控竞品新品上新、高频查收异常邮件 |
| **每月 1 号上午 9:00** | Interval: `Months` → Day `1` → `09:00` | `0 9 1 * *` | 月度账单汇总、老客户续费提醒 |

> **生死攸关的时区设置**：n8n 默认时区往往是 `UTC` 或 `America/New_York`！建完任何定时工作流后，**第一时间点击画布右上角 `...` → `Settings` → `Timezone` 改成 `Asia/Shanghai`**，否则你的“早 8 点早报”会在下午 4 点发出来！

## Webhook 节点核心参数配置表（新手照填零出错）

| 参数项 | 推荐填写值 | 为什么这么配（避坑真相） |
| --- | --- | --- |
| **HTTP Method** | `POST` | 外部表单、金数据、商城推送多字段数据 99% 都用 `POST` 传 JSON Body |
| **Path（路径名）** | `order-intake-v1`（有意义的英文短横线） | 别留默认的乱码 UUID，语义化路径方便后期维护识别 |
| **Authentication（鉴权）** | `Header Auth`（推荐）或查询参数暗号 | 防止网址泄露后被路人乱发垃圾请求刷爆你的 AI Token！例如要求 Header 必须带 `X-Secret-Token: my2026safe88` |
| **Respond（响应方式）** | `Immediately`（立刻回 200）或 `Using 'Respond to Webhook' Node` | 外部平台发完 Webhook 通常只等 **3~5 秒**，如果后面要跑 30 秒大模型，**务必选 `Immediately` 立刻先回成功**，让后面 AI 慢慢在后台跑，否则外部平台以为失败会重复推 3 次造成重复订单！ |
| **Test URL vs Production URL** | 调试时填带 `/webhook-test/` 的网址；**上线必换 `/webhook/` 正式网址！** | 80% 的新手上线失灵，都是忘了把表单后台里的 `-test` 删掉 |

## 可直接复制的测试命令与 Webhook 模拟新订单载荷

### 1. 模拟外部商城/表单发来的真实脱敏 JSON 订单

```json
{
  "order_id": "ORD-20260418-0921",
  "buyer_name": "陈静",
  "phone_masked": "139****5612",
  "product_name": "轻奢实木餐桌1.6米岩板款",
  "amount_cny": 3680,
  "buyer_remark": "麻烦周末送货上门包安装，家里电梯长1.8米不知道进不进得去，提前两小时电话联系我！",
  "created_at": "2026-04-18 22:14:05"
}
```

### 2. 订单备注智能解析大模型 Prompt（识别隐形风险）

```text
你是家具电商履约调度员。请解析下方新订单的买家备注，识别送货与安装隐患，并按 JSON 输出。

商品：{{ $json.body.product_name }}
金额：{{ $json.body.amount_cny }} 元
买家备注：{{ $json.body.buyer_remark }}

请严格输出以下 JSON 字段：
1. need_manual_call (Boolean)：只要涉及电梯尺寸风险、指定周末/加急时间、定制改尺寸、开发票抬头，一律填 true。
2. risk_tags (Array of String)：如 ["电梯尺寸核验", "指定周末派送", "需送前2小时致电"]。
3. dispatch_note (String)：给仓库和安装师傅看的一句话醒目叮嘱（30字以内）。
```

### 3. 一键给自己 Webhook 按门铃的测试指令（Mac 终端 / 在线工具都能用）

如果暂时没接外部表单，在 n8n Webhook 节点点击 **`Listen for test event`** 后，打开电脑终端（或用 Hoppscotch / Apifox 网页版发 POST 请求），把下面地址换成你的 `Test URL` 一跑，就能亲眼看到门铃秒响：

```bash
curl -X POST "你的n8n_Test_URL" \
  -H "Content-Type: application/json" \
  -H "X-Secret-Token: my2026safe88" \
  -d '{"order_id":"ORD-20260418-0921","buyer_name":"陈静","product_name":"轻奢实木餐桌1.6米岩板款","amount_cny":3680,"buyer_remark":"麻烦周末送货上门包安装，家里电梯长1.8米不知道进不进得去，提前两小时电话联系我！"}'
```

## 5 步手把手：亲手跑通一个“收到新订单 3 秒弹飞书提醒”的 Webhook 流水线

1. **新建工作流并先改东八区时区**
   在 n8n 点击右上角 `Create Workflow`，命名为 `order_webhook_alert`。点击右上角菜单 `...` → `Settings` → 将 `Timezone` 设为 `Asia/Shanghai` 后保存（养成一建表就改时区的肌肉记忆）。
2. **拖入 `Webhook` 触发器并加一把安全锁**
   添加 `Webhook` 节点，HTTP Method 选 `POST`，Path 填 `order-intake-v1`，Respond 选 **`Immediately`**（先回 200 防重推！）。Authentication 选 `Header Auth`，新建凭据：Name 填 `X-Secret-Token`，Value 填一段你自己的密码如 `my2026safe88`。
3. **点击监听并按下第一声测试门铃**
   在 Webhook 节点面板切换到 `Test URL`，复制网址，点击橘色按钮 **`Listen for test event`**（此时节点开始转圈等待）。立刻在终端或 Apifox 发送上面的测试订单 POST 请求。不到 1 秒，n8n 右侧面板就会亮起绿色，把整条 JSON 订单数据呈现在 `body` 字段下！
4. **串接 AI 解析节点与飞书群推送**
   在 Webhook 后接上 `Basic LLM Chain + Structured Output Parser`（引用 `` `{{ $json.body.buyer_remark }}` ``），再接上 `HTTP Request` 把 `dispatch_note` 和 `risk_tags` 推到你的飞书测试群。点击底部 `Test workflow`，确认飞书群立刻收到醒目提醒：“⚠️ 需人工核验电梯尺寸 + 周末派送 + 送前2小时致电”。
5. **切换正式门铃地址并打开 `Active` 总开关**
   回到 Webhook 节点切换到 **`Production URL`**（注意路径里没有 `-test` 了！），把右上角开关拨到 **`Active`** 绿灯状态。再用 `Production URL` 重新发一次测试请求——不用点开 n8n 画布，飞书群 3 秒内自动弹窗，并在 n8n 左侧 **`Executions`** 执行记录里看到一条完整的绿色成功日志，说明你的无人值守自动门铃正式投产！

## 小白高频翻车与 1 分钟急救表

| 翻车场景 / 常见报错 | 典型症状 | 根因诊断 | 1 分钟急救方案 |
| --- | --- | --- | --- |
| **表单平台配置好了 Webhook，但工作流上线后一条数据都收不到** | 调试时好好的，关了页面就彻底装死 | 犯了两大头号错误之一：填的是带 `/webhook-test/` 的测试地址，或者忘了把右上角 `Active` 拨绿 | 确认表单平台粘贴的是 **`Production URL`**，并且工作流右上角 `Active` 亮绿灯 |
| **客户只下了一笔单，飞书群却连弹了 3 条一模一样的重复消息** | 同一个订单号连发三次告警，表格也写了三行重复数据 | Webhook 设成了“等全部跑完才回复”，AI 跑了 15 秒导致表单平台判定超时并自动重试推送了 3 次 | Webhook 的 Respond 必须选 **`Immediately`**（秒回 200），并在写入表格前按 `order_id` 做一次去重查询 |
| **定时早报总是在下午 4 点或半夜 12 点发出来** | 明明设的 8:00，发消息时间差了整整 8 小时或 12 小时 | n8n 工作流级或全局级时区仍为默认的 UTC / 美东时间 | 点击工作流右上角 `Settings` 将 `Timezone` 显式设为 **`Asia/Shanghai`**，保存后切回画布重新开关一次 `Active` |
| **Webhook 里找不到 `buyer_remark`，显示 `undefined`** | 明明发过去了数据，用 `` `{{ $json.buyer_remark }}` `` 却取出来是空的 | n8n 的 Webhook 会把外部 POST 过来的 JSON 包在一层 **`body`** 字段下面 | 永远通过左侧预览面板鼠标拖拽字段，正确路径是 `` `{{ $json.body.buyer_remark }}` `` 而不是直接 `$json.buyer_remark` |

## 本章实操清单

- [ ] 学会在 n8n 工作流设置里第一时间把时区改成 `Asia/Shanghai`，并用 Cron 速查表写出“仅工作日早 8:30 触发”的定时节点。
- [ ] 亲手配置一个带 `Header Auth` 安全暗号、Respond 设为 `Immediately` 的 `Webhook` 触发器。
- [ ] 用 `curl` 或接口测试工具分别测通 `Test URL` 调试模式与开启 `Active` 后的 `Production URL` 静默模式，并在 `Executions` 日志里验收通过。
- [ ] 牢记 Webhook 上线三铁律：**加鉴权防刷、立刻回 200 防重推、正式地址去掉 `-test`。**
