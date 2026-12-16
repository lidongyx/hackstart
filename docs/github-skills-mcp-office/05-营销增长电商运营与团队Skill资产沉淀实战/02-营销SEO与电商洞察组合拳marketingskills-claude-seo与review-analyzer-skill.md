---
title: "营销 SEO 与电商洞察组合拳：marketingskills、claude-seo 与 review-analyzer-skill"
description: "零代码武装市场增长、跨境电商与个人求职三大高变现场景：落地 marketingskills、claude-seo、claude-ads、eCommerce-Skills、review-analyzer-skill 及 career-ops 与 Resume-Matcher。"
displayed_sidebar: github-skills-mcp-officeSidebar
sidebar_position: 2
---

# 营销 SEO 与电商洞察组合拳：marketingskills、claude-seo 与 review-analyzer-skill

跨境电商与增长负责人老陈最近陷入两头焦灼：一边是独立站投流成本越来越高，广告账户里几十组素材和关键词不知道怎么系统排查浪费、SEO 和新冒出来的 GEO（AI 搜索引用优化）又完全摸不着门道；另一边，公司刚上架一款新品，竞品链接下面攒了 2,000 多条中英文用户真实差评，运营团队手工看了两天只总结出“质量一般、物流慢”这种老板听了直摇头的废话，根本挖不出能直接用来改详情页和拍广告脚本的黄金痛点。

在 GitHub 高赞开源生态中，营销增长与电商运营早已有了一批极其扎实、按真实商业指标打磨的专业技能包：**增长与投流铁三角 `coreyhaines31/marketingskills`、`AgriciDaniel/claude-seo`、`AgriciDaniel/claude-ads`**，以及**电商选品与评论深挖双雄 `nexscope-ai/eCommerce-Skills`、`buluslan/review-analyzer-skill`**。顺带一提，如果你自己或团队近期涉及跳槽求职、岗位招聘与简历筛选，社区里同样爆火的 **`career-ops-hq/career-ops` 与 `srbhr/Resume-Matcher`** 也能用同一套思路帮你精准打磨简历与岗位匹配度。

## 一张图看懂：“评论挖痛点 → 落地页与 SEO/GEO 优化 → 广告诊断复盘”增长闭环

高ROI的增长从来不是靠拍脑袋写文案，而是让用户差评里吐出来的真话，直接驱动你的选品改进、官网 SEO/GEO 内容和广告素材迭代：

```mermaid
flowchart LR
    R["原始用户评论表 / 竞品反馈 CSV（脱敏导出）"] --> E1["buluslan/review-analyzer-skill（22 维评论深度洞察 + 写入飞书）"]
    R --> E2["nexscope-ai/eCommerce-Skills（电商选品机会与卖点拆解）"]
    E1 --> M1["coreyhaines31/marketingskills（转化文案 / 落地页 / 增长实验设计）"]
    E2 --> M1
    M1 --> M2["AgriciDaniel/claude-seo（SEO + AI 搜索 GEO 架构审计与优化）"]
    M1 --> M3["AgriciDaniel/claude-ads（广告账户诊断、受众拆解与素材迭代建议）"]
    M2 --> A["人工审核投放预算与合规 → 灰度上线验证真实 ROI"]
    M3 --> A
```

| 高赞开源仓库 | 所属业务赛道 | 核心能力亮点 | 直接替你省下的苦活 |
| --- | --- | --- | --- |
| `coreyhaines31/marketingskills` | 营销与转化增长 | 涵盖落地页转化率优化（CRO）、文案框架、产品定位、冷启动与增长实验的整套实战营销技能 | 告别空洞口号式文案，按成熟转化心理学框架快速重塑落地页与活动页 |
| `AgriciDaniel/claude-seo` | SEO 与 GEO 搜索优化 | 覆盖技术 SEO 体检、内容结构化、关键词意图布局以及面向 AI 搜索引擎的 GEO 权威度优化 | 让官网文章既能被传统搜索引擎收录，也更容易被各类 AI 问答直接引用推荐 |
| `AgriciDaniel/claude-ads` | 效果广告投放诊断 | 专注广告账户结构审查、投放指标诊断、受众分层与高转化广告变体文案生成 | 快速揪出烧钱不转化的低效计划，系统产出可做 A/B 测试的多角度广告钩子 |
| `nexscope-ai/eCommerce-Skills` | 电商选品与运营 | 面向跨境及国内电商场景的选品评估、Listing 卖点优化、竞品拆解与运营动作集合 | 把零散的选品判断标准结构化，快速输出新品差异化切入方案 |
| `buluslan/review-analyzer-skill` | 22 维评论洞察与飞书写入 | 从海量商品评价中按 22 个维度（使用场景、差评根因、惊喜点、人群画像等）提炼结构化洞察并支持联动写入飞书 | 把 2,000 条杂乱评论在 10 分钟内变成产品部和市场部都能直接照着改的行动表 |
| `career-ops-hq/career-ops` 与 `srbhr/Resume-Matcher` | 求职管理与简历匹配（个人拓展利器） | 系统管理投递进度、拆解目标 JD 真实关键词，并将你的履历与岗位需求逐条比对提出量化改写建议 | 告别一份海投简历打天下，针对高价值岗位快速校准经历亮点（绝不造假） |

## 手把手 4 步：从一份评论 CSV 到可落地的营销与投放改造方案

### 第 1 步：只装你当下岗位对应的 2~3 个核心技能

市场/独立站运营优先装 `coreyhaines31/marketingskills` + `AgriciDaniel/claude-seo` + `AgriciDaniel/claude-ads`；电商产品与店铺运营优先装 `nexscope-ai/eCommerce-Skills` + `buluslan/review-analyzer-skill`；正在看新机会或负责招聘筛人的同学则单独新建一个求职目录装 `career-ops-hq/career-ops` 或试用 `srbhr/Resume-Matcher`。全部都可以通过 `npx skills` 或离线 Zip 稳装落盘。

### 第 2 步：准备好“已脱敏的真实一手数据”

把电商平台导出的评论 CSV、独立站近期搜索词与页面清单，或者广告后台导出的计划表现表（**先删掉买家姓名、手机号、收货地址和公司敏感账号 ID**）放进专属分析目录 `./growth-audit/`。

### 第 3 步：先做“22 维用户原声挖掘”，再一键连出改版清单与广告钩子

不要只问“帮我写 10 条广告语”，直接复制下面这张组合提示词卡，让 Agent 先从真实用户评论里挖出带原话证据的痛点，再顺手联动 `marketingskills` 和 `claude-seo` / `claude-ads` 输出立刻能测的改版方案。

### 可直接复制：串联评论洞察 + 落地页优化 + SEO/广告诊断的提示词卡

```text
我已在当前目录 ./growth-audit/ 放好了脱敏后的【商品评论表 reviews.csv】与【当前落地页/Listing 文案 current-page.md】。
请按“先挖证据、再给改版、最后出投放素材”的三步闭环帮我完成分析（请调用已安装的 review-analyzer-skill、eCommerce-Skills、marketingskills、claude-seo 与 claude-ads 中对应可用技能）：

1. 【22 维评论深度洞察】：
   调用 buluslan/review-analyzer-skill 对 reviews.csv 做多维度拆解，提炼出“Top 5 真实购买动机、Top 5 高频退货/差评根因、最被忽视的隐藏使用场景”，每条结论必须附带至少 2 条真实用户原话摘录与出现频次占比；如需同步团队，整理成可直接写入飞书多维表格的标准字段表。
2. 【落地页与 SEO/GEO 改造】：
   基于上述真实用户原声，调用 marketingskills 与 claude-seo 审查 current-page.md，指出当前页面没答到用户疑虑的 3 个硬伤，重写首屏核心卖点（Hero Section）、3 组带证据的 FAQ（兼顾传统 SEO 关键词与 AI 搜索 GEO 清晰问答结构）。
3. 【广告素材 A/B 测试钩子】：
   调用 claude-ads，针对挖掘出的 3 个不同人群痛点，各生成 2 组可直接测试的广告开头钩子（Hook）与核心诉求，并给出小预算灰度测试的观察指标与止损线建议。
```

### 第 4 步：附赠个人职业加分小招——用 `Resume-Matcher` 与 `career-ops` 做岗位校准

无论你是求职者还是招聘官，把你的原始简历和目标岗位的真实 JD 放进独立隐私目录，借助 `srbhr/Resume-Matcher` 的匹配度分析思路找出能力覆盖盲区与表达弱项，再用 `career-ops-hq/career-ops` 管理跟进节奏——重点是把你**原本就做过但写得太虚的项目成果**用量化数字讲清楚，彻底杜绝虚构履历。

## 安全审计与人工核验标准

营销、电商和求职数据直接关系到真金白银的广告费、平台封店风险与个人隐私，必须严守 5 条核验底线：

- **广告与店铺后台“只分析导出表、绝不给自动改出价权限”**：用 `claude-ads` 或电商技能做诊断时，一律导出报表离线分析或只读查询；所有预算调整、出价修改、上新改价动作，必须由运营人员人工核对后在官方后台亲自操作。
- **买家与候选人隐私彻底脱敏**：评论 CSV、订单表或求职简历在喂给外部模型前，必须先删净姓名、电话、邮箱、收货地址、订单号等个人身份信息（PII），守住数据合规红线。
- **平台政策与广告合规复查**：AI 生成的电商 Listing 卖点、功效宣称与广告钩子，必须对照目标平台（亚马逊、抖音、小红书、Meta、Google Ads）最新违禁词与医疗/功效合规政策逐字审核，严禁夸大功效导致商品下架或广告户被封。
- **飞书写入先建测试表**：使用 `review-analyzer-skill` 的飞书写入能力时，第一次务必指向新建的空白测试多维表格，确认字段映射和中文编码完全正确后再切入正式业务看板。
- **求职简历严守“真实底线”**：用 `Resume-Matcher` 优化简历只允许调整呈现顺序、对齐专业术语和量化已有成果，严禁让 AI 凭空编造你从未掌握的技能或虚报业绩数字。

## 常见翻车急救表

| 翻车现场 | 真实病因 | 1 分钟急救招式 |
| --- | --- | --- |
| **几千条评论 CSV 一口气喂给 AI，结果分析漏掉大半甚至报错** | 原始文件行数和字符数远超单次对话窗口容量 | 先让 Agent 写一行轻量脚本按星级（1~3 星差评优先 + 5 星长评抽样）分组统计并分批提炼，再汇总合成 22 维洞察总表。 |
| **`claude-seo` 给出的优化建议太偏英文海外站，国内落地别扭** | 技能默认面向 Google 英文搜索生态 | 在指令中明确指定“面向中文市场 / 微信公众号 / 小红书 / 百度与国内 AI 搜索引擎（GEO）”，保留其结构化内容框架，把关键词策略替换为中文真实搜索词。 |
| **广告文案和卖点写得都很像教科书，毫无转化冲击力** | 没有给足真实用户差评原话和具体产品参数，AI 只能靠套话硬凑 | 把上一步从 `review-analyzer-skill` 里挖出的真实顾客口头禅和具体实测对比数字直接塞进提示词，要求每一句卖点都必须对应一条真实痛点。 |

## 本章实操清单

- [ ] 按你的当前岗位，从本章精选仓库中挑出 2 个最刚需的 Skill（例如电商选 `review-analyzer-skill` + `eCommerce-Skills`，市场选 `marketingskills` + `claude-seo`）完成稳装。
- [ ] 导出一份已删去买家隐私字段的真实评论表或现有产品落地页文案，完整跑通一遍“痛点挖掘 → 落地页/FAQ 改版 → 3 组测试钩子”闭环。
- [ ] 把输出方案中你准备采纳的 2 处改动人工复核合规后小范围灰度上线，一周后用真实点击率或转化率对比验证效果。
