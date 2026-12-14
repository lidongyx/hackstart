import React, {useMemo, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Briefcase,
  Cable,
  CheckCircle2,
  Compass,
  GraduationCap,
  Layers,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Video,
  Workflow,
  Wrench,
} from 'lucide-react';
import clsx from 'clsx';

import {TOTAL_BOOK_COUNT, TOTAL_CHAPTER_COUNT, TOTAL_PREVIEW_COUNT} from '@site/src/lib/bookCatalog';
import styles from './BotMapPage.module.css';

type ScenarioKey = 'all' | 'office' | 'agent' | 'ecommerce' | 'media' | 'industry';

type BotComparison = {
  name: string;
  badge: string;
  tagline: string;
  runtime: string;
  bestFor: string;
  domesticNote: string;
  bookLabel: string;
  bookHref: string;
};

type ScenarioPlaybook = {
  key: Exclude<ScenarioKey, 'all'>;
  categoryLabel: string;
  title: string;
  pain: string;
  stack: Array<{role: string; tools: string}>;
  pitfall: string;
  books: Array<{title: string; href: string}>;
  workshop?: {title: string; href: string};
};

const BOT_COMPARISONS: readonly BotComparison[] = [
  {
    name: 'OpenClaw（开源自托管 / 龙虾）',
    badge: '7×24 主动干活',
    tagline: '运行在自己电脑或云主机上的主权级 AI Bot，自带定时心跳与长记忆',
    runtime: '本地 Mac/Windows 或自有云主机',
    bestFor: '想把 Bot 接入微信/企微/飞书/钉钉，每天自动巡检竞品、盯数据、写早报的人',
    domesticNote: '配合 HackStart API 即可稳定调用主流旗舰模型，按量计费可控预算',
    bookLabel: '最新 AI Bot 与 7×24 随身数字员工',
    bookHref: '/docs/ai-bot-agents/intro/',
  },
  {
    name: 'Manus（云端沙盒智能体）',
    badge: '给目标交成品',
    tagline: '自带云端虚拟电脑，自主上网调研、读表写代码并直接交付报告或网页',
    runtime: '云端独立沙盒（免装机）',
    bestFor: '临时要做深度竞品调研、行业分析、多资料汇总与快速出原型的人',
    domesticNote: '适合按任务触发交付；涉及公司高度机密内网文件建议优先走本地工具',
    bookLabel: '最新 AI Bot 与 7×24 随身数字员工',
    bookHref: '/docs/ai-bot-agents/intro/',
  },
  {
    name: '扣子空间 / Coze（零代码工作流）',
    badge: '国内生态最顺手',
    tagline: '可视化拖拽搭工作流与多 Bot 协同，一键发布到飞书、微信生态与网页表单',
    runtime: '云端零代码可视化编排',
    bestFor: '零技术运营、自媒体与中小电商，快速上线热点早报、内容一鱼多吃与售后分流',
    domesticNote: '国内直连无网络折腾，中文插件与飞书/抖店生态贴合度极高',
    bookLabel: '零代码 AI 工作流实战',
    bookHref: '/docs/ai-workflow/intro/',
  },
  {
    name: 'Claude Cowork（桌面合规助理）',
    badge: '本地文档安全',
    tagline: '严格限制在指定文件夹内工作，擅长批量整理敏感 Word/Excel/PPT 与合同',
    runtime: '桌面端本地文件夹授权沙盒',
    bestFor: '财务、法务、HR、咨询顾问等需要高安全合规的本地办公场景',
    domesticNote: '适合作为高隐私本地资料处理器，与云端工作流形成安全隔离分工',
    bookLabel: '最新 AI Bot 与 7×24 随身数字员工',
    bookHref: '/docs/ai-bot-agents/intro/',
  },
  {
    name: 'Codex App & CLI（全能桌面命令中心）',
    badge: '本地文件 + 浏览器 + 造工具',
    tagline: '多线程 Worktree 并行、内置浏览器、Skill 技能扩展与零代码造小工具底座',
    runtime: '本地电脑（支持 T3 Code / Orca 手机远控）',
    bestFor: '想批量处理本地文件、自动跑飞书 CLI、做交互式业务网页与一人公司提效的人',
    domesticNote: '通过 HackStart API 一页配置即可国内稳定直连，配合 CC Switch 秒切配置',
    bookLabel: '零基础上手 AI Agent：数字员工',
    bookHref: '/docs/codexstart/intro/',
  },
];

const SCENARIO_PLAYBOOKS: readonly ScenarioPlaybook[] = [
  {
    key: 'office',
    categoryLabel: 'AI 办公与职场提效',
    title: '白领日常：PPT、洗表对账、会议纪要与飞书自动化',
    pain: '天天加班改 PPT 排版、手工合 50 张表对账、写周报述职像记流水账。',
    stack: [
      {role: '做可编辑 PPT', tools: 'WPS AI / Gamma + GitHub PPT Skill（Anthropic pptx / ppt-master）'},
      {role: '表格清洗对账', tools: 'WPS/Excel + 大模型直接算表与公式生成 + 可交互 HTML 简报'},
      {role: '飞书自动运转', tools: '飞书多维表格 AI（零代码）或 官方 lark-cli + 私人早报通知'},
    ],
    pitfall: '不要把含客户手机号、底价、身份证的原始表格直接上传公网工具；先用脱敏清单替换敏感列再喂给 AI。',
    books: [
      {title: 'AI 做 PPT 实战小册', href: '/docs/ai-ppt/intro/'},
      {title: 'AI 表格与职场数据分析', href: '/docs/ai-excel-data/intro/'},
      {title: 'AI 文档、会议与汇报提效', href: '/docs/codex-office/intro/'},
      {title: 'AI 与飞书零基础办公自动化', href: '/docs/ai-feishu-cli/intro/'},
    ],
    workshop: {title: '用 Codex 把杂乱资料变成工作简报', href: '/docs/workshops/codex-office-brief/intro/'},
  },
  {
    key: 'agent',
    categoryLabel: 'AI Agent、最新 Bot 与造工具',
    title: '一人公司与效率玩家：养 7×24 随身 Bot + 零代码造实用工具',
    pain: '每天都在聊天框里重复粘贴同一套提示词，关掉网页 AI 就停工，想做个报价页/活动页还得找外包。',
    stack: [
      {role: '7×24 定时巡检', tools: 'OpenClaw（本地/云主机）或 扣子定时工作流 + 企微/飞书/钉钉群播报'},
      {role: '桌面批处理', tools: 'Codex App + Skill/MCP 技能包 + T3 Code / Orca 手机远控派活'},
      {role: '零代码造小工具', tools: 'Codex / Lovable / Bolt 30 分钟做报价器、活动页、巡检工具并免费上线'},
    ],
    pitfall: '给 Bot 开通权限时一定坚持“先只读后写入、先测试群后正式群、先设每日预算上限”，绝不裸奔跑自动外发。',
    books: [
      {title: '最新 AI Bot 全景与 7×24 随身数字员工实战', href: '/docs/ai-bot-agents/intro/'},
      {title: '零代码用 AI 造业务小工具与营销落地页', href: '/docs/ai-nocode-tools/intro/'},
      {title: '零基础上手 AI Agent：数字员工实战', href: '/docs/codexstart/intro/'},
      {title: '零代码 AI 工作流实战（Coze / Dify / n8n）', href: '/docs/ai-workflow/intro/'},
    ],
    workshop: {title: '30 分钟搭一个 7×24 微信/飞书每日情报 Bot', href: '/docs/workshops/bot-daily-radar/intro/'},
  },
  {
    key: 'ecommerce',
    categoryLabel: 'AI 电商与跨境运营',
    title: '电商老板与店群运营：爆款视觉投流 + 多店指纹浏览器自动化',
    pain: '拍图测视频烧钱慢、投流算不清含退货率的真实毛利；管理十几个店铺每天切号上架、改价、盯差评累垮。',
    stack: [
      {role: '商品图与投流素材', tools: 'GPT Image / 即梦 / Photoroom / 美图设计室 + 可灵图生视频裂变 20 条测材'},
      {role: '投流 ROI 复盘', tools: '导出千川/Meta/亚马逊报表 → AI 核算含退货率保本投产线与加减仓建议'},
      {role: '多店矩阵自动化', tools: 'AdsPower / 比特 / 紫鸟 / 飞跨指纹浏览器 + 影刀 RPA / ERP 模板合规批处理'},
    ],
    pitfall: '多店自动化严守平台合规与防关联红线：必须坚持“先商品事实库防违禁词、能用 ERP/官方 API 就不硬点页面、遇人机验证必须人工接管”。',
    books: [
      {title: 'AI 电商视觉、素材裂变与智能投流实战', href: '/docs/ai-ecommerce-ads/intro/'},
      {title: 'AI 电商多店矩阵：指纹浏览器与 RPA/Agent 自动化', href: '/docs/ai-ecommerce-matrix/intro/'},
    ],
    workshop: {title: '做一套电商主图与投流测试素材包', href: '/docs/workshops/ecommerce-ad-kit/intro/'},
  },
  {
    key: 'media',
    categoryLabel: 'AI 视频、数字人与内容营销',
    title: '自媒体、门店与品牌增长：数字人口播日更 + 小红书/私域成交',
    pain: '老板不愿频繁出镜拍片、剪一条视频花半天、小红书和公众号写了像“机器味水文”没流量、加到企微聊不成交。',
    stack: [
      {role: '数字人与短视频剪辑', tools: '去 AI 味口播脚本 + HeyGen / 蝉镜 / 即梦数字人 + 剪映 AI 粗剪与 40% B-roll 混剪'},
      {role: '小红书与公众号矩阵', tools: '热点选题雷达 + 封面视觉统一模板 + 个人风格卡改写去机器味'},
      {role: '私域转化闭环', tools: '企微/微信朋友圈日历 + AI 社群答疑 Bot + 高意向客户分层跟进话术'},
    ],
    pitfall: '数字人严禁未经授权克隆他人肖像与声音；成片切忌站桩念稿到底，需加入实拍/屏幕 B-roll 并按平台要求标注 AI 辅助声明。',
    books: [
      {title: 'AI 短视频批量剪辑与数字人带货/IP 实战', href: '/docs/ai-video-digital-human/intro/'},
      {title: 'AI 内容营销、小红书/公众号爆款与私域转化', href: '/docs/ai-content-marketing/intro/'},
      {title: '打造个人 AI 知识库与工作台', href: '/docs/codex-knowledge-base/intro/'},
    ],
    workshop: {title: '30 分钟产出一条数字人口播短视频', href: '/docs/workshops/digital-human-short-video/intro/'},
  },
  {
    key: 'industry',
    categoryLabel: 'AI 教育与团队管理',
    title: '学校老师、家长与中小团队管理者：备课批改 + 销售招聘经营提效',
    pain: '老师深夜改作文出变式题熬到凌晨、家长辅导作业鸡飞狗跳；老板管销售管招聘靠吼、回款与项目卡点总滞后。',
    stack: [
      {role: '高效教学与辅导', tools: 'OCR 试卷数字化 + 分层教案与变式题 + 离线单页 HTML 课堂教具 + 苏格拉底式家长引导'},
      {role: '销售与招聘提效', tools: '通话/沟通录音自动复盘 + 销冠陪练 Bot + 批量简历初筛与结构化面试题单'},
      {role: '团队经营驾驶舱', tools: '飞书/企微/钉钉打通日报周报、SOP 沉淀与回款/现金流自动预警'},
    ],
    pitfall: '学科题解与答案必须老师逐题人工复核零差错；学生真实姓名成绩与公司员工隐私绝不外泄到公开演示或未脱敏模型中。',
    books: [
      {title: 'AI 高效教学、备课批改与家长辅导实战', href: '/docs/ai-education/intro/'},
      {title: '老板与管理者的 AI 销售、招聘与日常管理', href: '/docs/ai-business-management/intro/'},
    ],
    workshop: {title: '用 AI 做一堂互动公开课课件与随堂测验页', href: '/docs/workshops/ai-interactive-lesson/intro/'},
  },
];

const QUICK_PATHS = [
  {
    tag: '完全零基础职场人',
    time: '首周末 3 小时上手',
    route: 'AI 表格与数据分析 → AI 文档与汇报 → AI 与飞书自动化',
    cta: '先读《AI 表格与职场数据分析》试读',
    href: '/docs/ai-excel-data/intro/',
  },
  {
    tag: '想紧跟最新 Bot / 一人公司',
    time: '当天跑通第一个 Bot',
    route: '免费 API 一页接入 → 最新 AI Bot 7×24 数字员工 → 零代码造业务小工具',
    cta: '先读《最新 AI Bot 全景与数字员工》试读',
    href: '/docs/ai-bot-agents/intro/',
  },
  {
    tag: '电商卖家 / 运营 / 营销增长',
    time: '直接用于本周业绩',
    route: 'AI 电商视觉与投流 → AI 电商多店矩阵 → AI 短视频剪辑与数字人',
    cta: '先读《AI 电商视觉与智能投流》试读',
    href: '/docs/ai-ecommerce-ads/intro/',
  },
  {
    tag: '老师 / 家长 / 团队老板',
    time: '当晚减负 2 小时',
    route: 'AI 教学备课与辅导 或 老板 AI 销售与团队管理 → AI 做 PPT 实战',
    cta: '先读《AI 高效教学与家长辅导》试读',
    href: '/docs/ai-education/intro/',
  },
] as const;

const FILTER_TABS: Array<{key: ScenarioKey; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>>}> = [
  {key: 'all', label: '全部场景', icon: Compass},
  {key: 'office', label: '职场办公', icon: Briefcase},
  {key: 'agent', label: 'Bot 与造工具', icon: Bot},
  {key: 'ecommerce', label: '电商与多店', icon: ShoppingBag},
  {key: 'media', label: '视频与营销', icon: Video},
  {key: 'industry', label: '教育与管理', icon: GraduationCap},
];

export default function BotMapPage(): ReactNode {
  const [activeTab, setActiveTab] = useState<ScenarioKey>('all');

  const visiblePlaybooks = useMemo(
    () => (activeTab === 'all' ? SCENARIO_PLAYBOOKS : SCENARIO_PLAYBOOKS.filter((item) => item.key === activeTab)),
    [activeTab],
  );

  return (
    <Layout
      title="2026 AI 工具与 Bot 选型地图（公开免费）"
      description="面向零技术初学者的免费一页 AI Agent、最新 Bot、工作流与电商/视频/教育/管理实用工具选型指南，30 秒找到适合你的工具组合与学习路线。">
      <div className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <div className={styles.heroBadgeRow}>
                <span className={styles.freePill}>
                  <Sparkles aria-hidden="true" />
                  公开免费 · 零技术速查
                </span>
                <span className={styles.stackPill}>
                  <Compass aria-hidden="true" />
                  2026 AI Bot &amp; 实用场景全景
                </span>
              </div>
              <h1>2026 AI 工具与 Bot 选型地图</h1>
              <p className={styles.heroLead}>
                市面上的 AI 工具每天都在刷屏：<strong>OpenClaw、Manus、扣子空间、Claude Cowork、Codex、指纹浏览器 RPA、数字人剪辑</strong>到底怎么选、怎么组合才不花冤枉钱？这一页直接按真实岗位与业务目标帮你配好黄金工具链，并对应到全站 {TOTAL_BOOK_COUNT} 本实战小册（开放 {TOTAL_PREVIEW_COUNT} 节免费试读）。
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryBtn} href="#scenario-guide">
                  按岗位选工具组合
                  <ArrowRight aria-hidden="true" />
                </a>
                <Link className={styles.secondaryBtn} to="/docs/integration/intro/">
                  <Cable aria-hidden="true" />
                  去配 HackStart API（免费一页）
                </Link>
                <Link className={styles.secondaryBtn} to="/book/">
                  <BookOpen aria-hidden="true" />
                  浏览全部 {TOTAL_BOOK_COUNT} 本小册
                </Link>
              </div>
            </div>

            <aside className={styles.heroCard} aria-label="选型三原则">
              <h2>零基础选 AI 工具的 3 条防踩坑原则</h2>
              <ul>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>先定高频痛点，再选工具：</strong>别为了尝鲜装 10 个软件，先拿每天最耗时的 1 件重复活跑通闭环。</span>
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>聊天框 → 工作流 → 主动 Bot 三级跳：</strong>临时任务用对话，固定流程用工作流，定时巡检用 7×24 Bot。</span>
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>数据安全与平台合规放第一位：</strong>敏感信息先脱敏，高风险操作设人工确认，严守平台风控与隐私边界。</span>
                </li>
              </ul>
            </aside>
          </div>
        </section>

        <main className={styles.main}>
          <section className={styles.section} aria-labelledby="bot-matrix-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.sectionEyebrow}>01 · 2026 AI BOT &amp; AGENT 横评</p>
                <h2 id="bot-matrix-title">五大主流 AI Bot / 数字员工怎么选？</h2>
              </div>
              <p className={styles.sectionDesc}>
                不要问“哪个 Bot 最强”，关键看它跑在哪儿、能不能接入你的微信/飞书/本地文件、以及国内使用稳不稳定。
              </p>
            </div>

            <div className={styles.botGrid}>
              {BOT_COMPARISONS.map((bot) => (
                <article className={styles.botCard} key={bot.name}>
                  <div className={styles.botCardHead}>
                    <h3>{bot.name}</h3>
                    <span className={styles.botBadge}>{bot.badge}</span>
                  </div>
                  <p className={styles.botTagline}>{bot.tagline}</p>
                  <dl className={styles.botMeta}>
                    <div>
                      <dt>运行位置</dt>
                      <dd>{bot.runtime}</dd>
                    </div>
                    <div>
                      <dt>最适合谁</dt>
                      <dd>{bot.bestFor}</dd>
                    </div>
                    <div>
                      <dt>国内落地提示</dt>
                      <dd>{bot.domesticNote}</dd>
                    </div>
                  </dl>
                  <Link className={styles.botLink} to={bot.bookHref}>
                    <BookOpen aria-hidden="true" />
                    <span>配套小册：{bot.bookLabel}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.section} id="scenario-guide" aria-labelledby="scenario-guide-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.sectionEyebrow}>02 · 按岗位与业务场景配工具链</p>
                <h2 id="scenario-guide-title">对号入座：你的日常工作该怎么搭 AI 组合拳？</h2>
              </div>
              <p className={styles.sectionDesc}>
                点击下方方向筛选，直接拿走现成的工具搭配清单、高频避坑红线和对应小册试读入口。
              </p>
            </div>

            <div className={styles.filterBar} role="tablist" aria-label="业务场景筛选">
              {FILTER_TABS.map(({key, label, icon: Icon}) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === key}
                  className={clsx(styles.filterBtn, activeTab === key && styles.filterBtnActive)}
                  onClick={() => setActiveTab(key)}>
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className={styles.playbookList}>
              {visiblePlaybooks.map((item) => (
                <article className={styles.playbookCard} data-group={item.key} key={item.key}>
                  <div className={styles.playbookTop}>
                    <span className={styles.playbookTag}>{item.categoryLabel}</span>
                    <h3>{item.title}</h3>
                    <p className={styles.playbookPain}><strong>典型痛点：</strong>{item.pain}</p>
                  </div>

                  <div className={styles.stackGrid}>
                    {item.stack.map((slot) => (
                      <div className={styles.stackBox} key={slot.role}>
                        <span>{slot.role}</span>
                        <p>{slot.tools}</p>
                      </div>
                    ))}
                  </div>

                  <div className={styles.pitfallBox}>
                    <ShieldAlert aria-hidden="true" />
                    <div>
                      <strong>安全与防踩坑提醒：</strong>
                      <span>{item.pitfall}</span>
                    </div>
                  </div>

                  <div className={styles.playbookFooter}>
                    <div className={styles.bookPills}>
                      {item.books.map((book) => (
                        <Link key={book.href} className={styles.bookPill} to={book.href}>
                          <BookOpen aria-hidden="true" />
                          <span>{book.title}</span>
                          <ArrowUpRight aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                    {item.workshop && (
                      <Link className={styles.workshopPill} to={item.workshop.href}>
                        <Wrench aria-hidden="true" />
                        <span>配套 Workshop：{item.workshop.title}</span>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.section} aria-labelledby="quick-path-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.sectionEyebrow}>03 · 30 秒决定今天先看哪一本</p>
                <h2 id="quick-path-title">4 条零基础周末速通路线</h2>
              </div>
              <p className={styles.sectionDesc}>
                全站共 {TOTAL_BOOK_COUNT} 本实战小册（{TOTAL_CHAPTER_COUNT} 节），每本前 2~3 节均完全免费开放试读，不用焦虑学不完，先挑最能立刻省时间的那一条线开干。
              </p>
            </div>

            <div className={styles.pathGrid}>
              {QUICK_PATHS.map((path) => (
                <Link className={styles.pathCard} key={path.tag} to={path.href}>
                  <div className={styles.pathMeta}>
                    <span>{path.tag}</span>
                    <small>{path.time}</small>
                  </div>
                  <p className={styles.pathRoute}>{path.route}</p>
                  <span className={styles.pathCta}>
                    {path.cta}
                    <ArrowRight aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className={styles.bottomCta} aria-label="下一步行动">
            <div>
              <h2>选好路线了？现在就免费跑通第一步</h2>
              <p>
                先免费看一页 API 接入指南把底座配好，或直接进小册目录试读前 {TOTAL_PREVIEW_COUNT} 节公开章节；需要安装答疑也可扫码进交流群。
              </p>
            </div>
            <div className={styles.bottomCtaActions}>
              <Link className={styles.primaryBtn} to="/book/">
                <Layers aria-hidden="true" />
                浏览全部 {TOTAL_BOOK_COUNT} 本实战小册
              </Link>
              <Link className={styles.secondaryBtn} to="/docs/integration/intro/">
                <Workflow aria-hidden="true" />
                免费 API 接入指南
              </Link>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}
