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
  Layers,
  Megaphone,
  ShieldAlert,
  Sparkles,
  Video,
  Workflow,
  Wrench,
} from 'lucide-react';
import clsx from 'clsx';

import {TOTAL_BOOK_COUNT, TOTAL_CHAPTER_COUNT, TOTAL_PREVIEW_COUNT} from '@site/src/lib/bookCatalog';
import styles from './BotMapPage.module.css';

type ScenarioKey = 'all' | 'office' | 'media' | 'agent' | 'ecommerce' | 'workflow';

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
    name: '扣子空间 / Coze（零代码工作流）',
    badge: '零门槛国内首选',
    tagline: '可视化拖拽搭工作流与多 Bot 协同，一键发布到飞书、微信生态与网页表单',
    runtime: '云端网页零代码可视化编排',
    bestFor: '不懂技术的运营、市场、行政与中小团队，快速搭建热点早报、内容一鱼多吃与智能客服分流',
    domesticNote: '国内直连无需折腾网络，中文插件与飞书、企业微信生态贴合度极高',
    bookLabel: '零代码 AI 工作流实战',
    bookHref: '/docs/ai-workflow/intro/',
  },
  {
    name: 'OpenClaw（7×24 自托管数字员工）',
    badge: '7×24 主动干活',
    tagline: '运行在自己电脑或轻量云主机上的专属 AI Bot，自带定时心跳与长记忆',
    runtime: '本地电脑或轻量云主机',
    bestFor: '想把 Bot 接入飞书/企微/钉钉，每天自动巡检行业动态、盯数据、催待办发早报的人',
    domesticNote: '配合 HackStart API 即可稳定调用主流模型，按量计费且可设每日预算上限',
    bookLabel: 'AI Bot 与 7×24 随身数字员工实战',
    bookHref: '/docs/ai-bot-agents/intro/',
  },
  {
    name: 'Manus / Deep Research（云端调研交付）',
    badge: '给目标交成品',
    tagline: '自主检索公开资料、整理表格并直接交付带出处的调研报告或交互网页',
    runtime: '云端独立沙盒（免安装软件）',
    bestFor: '临时要做行业研究、竞品功能价格对比、多文档汇总与快速出业务方案原型的人',
    domesticNote: '适合公开资料调研；涉及公司机密合同与财务明细建议优先走本地工具',
    bookLabel: 'AI Bot 与 7×24 随身数字员工实战',
    bookHref: '/docs/ai-bot-agents/intro/',
  },
  {
    name: 'Claude Cowork（本地合规文档助理）',
    badge: '本地文档高隐私',
    tagline: '严格限制在指定文件夹内工作，擅长批量整理敏感 Word、Excel、PDF 与合同',
    runtime: '桌面端本地文件夹授权沙盒',
    bestFor: '财务、采购、法务、HR 等需要高隐私安全保护的本地办公文档批处理场景',
    domesticNote: '适合作为高敏感本地资料处理器，与云端工作流形成安全隔离分工',
    bookLabel: 'AI 处理 PDF 全攻略',
    bookHref: '/docs/ai-pdf/intro/',
  },
  {
    name: '桌面 AI 助手（Codex App + 办公 Skill）',
    badge: '文件批处理 + 造小工具',
    tagline: '批量重命名归档 500 份文件、PDF/表格批处理、自动操作浏览器与零代码做交互看板',
    runtime: '本地 Mac / Windows 桌面软件',
    bestFor: '想告别重复复制粘贴，直接让 AI 帮自己处理本地文件夹、生成可编辑 PPT/HTML 看板的人',
    domesticNote: '按一页配置指南接入 HackStart API 即可国内稳定直连，配合 CC Switch 30 秒搞定',
    bookLabel: '零基础 AI 桌面助手实战',
    bookHref: '/docs/codexstart/intro/',
  },
];

const SCENARIO_PLAYBOOKS: readonly ScenarioPlaybook[] = [
  {
    key: 'office',
    categoryLabel: 'Office 与 PDF 文档',
    title: '高频日常办公：PPT、Excel 洗表对账、Word 汇报与 PDF 批量处理',
    pain: '天天加班调 PPT 排版、手工合 50 张表对账、一张张抄 PDF 发票金额、读百页合同标书抓不住重点。',
    stack: [
      {role: '做可编辑 PPT', tools: 'WPS AI / Gamma / Kimi PPT + 结论先行大纲与版式规范'},
      {role: 'Excel 清洗对账', tools: 'Excel / WPS + 大模型写公式与批量合表 + 总量守恒复核'},
      {role: 'PDF 批量提数精读', tools: 'MinerU / WPS OCR 还原表格 + AI 批量提取发票入表 + 带页码合同风险初筛'},
    ],
    pitfall: '不要把含客户手机号、底价、身份证的原始表格或合同直接上传公网工具；先按脱敏清单替换敏感列再交给 AI。',
    books: [
      {title: 'AI 做可编辑 PPT 实战小册', href: '/docs/ai-ppt/intro/'},
      {title: 'AI 表格与 Excel/WPS 数据分析', href: '/docs/ai-excel-data/intro/'},
      {title: 'AI 文档写作、会议纪要与汇报', href: '/docs/codex-office/intro/'},
      {title: 'AI 处理 PDF 全攻略', href: '/docs/ai-pdf/intro/'},
    ],
    workshop: {title: '10 分钟批量提取 50 份 PDF 发票与回单入 Excel', href: '/docs/workshops/ai-pdf-invoice-batch/intro/'},
  },
  {
    key: 'media',
    categoryLabel: '视觉、图表与音视频',
    title: '高颜值呈现与传播：数据可视化大屏、商业海报与零出镜音视频剪辑',
    pain: '汇报全是密密麻麻数字表格、找设计排队做海报封面、想做讲解视频/口播短片却不敢出镜、剪片耗半天。',
    stack: [
      {role: '数据可视化与流程图', tools: 'AI 图表选型 + Mermaid/Napkin 流程图与信息图 + 一句话生成交互 HTML 看板'},
      {role: '商业视觉与修图', tools: '即梦 / GPT Image / 美图设计室 / Canva + 品牌视觉风格卡统一画风'},
      {role: '职场音视频与剪辑', tools: 'PPT 转 AI 配音讲解视频 + 剪映 AI 粗剪去气口 + 合规数字人 40:60 B-roll 混剪'},
    ],
    pitfall: '数字人严禁未经授权克隆他人肖像与声音；商用海报与字体务必核对免费商用授权，避免平台侵权投诉。',
    books: [
      {title: 'AI 数据可视化与商业图表实战', href: '/docs/ai-data-viz/intro/'},
      {title: 'AI 商业视觉设计与零出镜音视频', href: '/docs/ai-visual-audio/intro/'},
      {title: 'AI 短视频批量剪辑与数字人口播', href: '/docs/ai-video-digital-human/intro/'},
    ],
    workshop: {title: '15 分钟把一份 PPT 变成带自然 AI 配音与字幕的讲解视频', href: '/docs/workshops/ai-ppt-to-video/intro/'},
  },
  {
    key: 'agent',
    categoryLabel: '工作流、Bot 与自动化',
    title: '从手工搬运到自动运转：零代码工作流 + 7×24 AI Bot + 零代码小工具',
    pain: '每天在聊天框里重复贴同一段提示词，关掉网页 AI 就停工；想做个交互报价器或活动报名页还得找外包。',
    stack: [
      {role: '零代码工作流', tools: '扣子 Coze / Dify / n8n 拖拽搭起早报、内容一鱼多吃与智能客服分流'},
      {role: '7×24 随身 Bot', tools: 'OpenClaw 或扣子定时任务 + 飞书/企微/钉钉群自动播报与催办'},
      {role: '桌面批处理与造工具', tools: '桌面 AI 助手批量归档 500 文件 + 30 分钟零代码做报价器/报名页并免费上线'},
    ],
    pitfall: '给 Bot 开通权限时必须坚持“先只读后写入、先测试群后正式群、先设每日预算上限”，绝不裸奔自动群发。',
    books: [
      {title: '零代码 AI 工作流实战', href: '/docs/ai-workflow/intro/'},
      {title: 'AI Bot 与 7×24 随身数字员工', href: '/docs/ai-bot-agents/intro/'},
      {title: '零基础 AI 桌面助手批处理', href: '/docs/codexstart/intro/'},
      {title: '零代码用 AI 造业务小工具与落地页', href: '/docs/ai-nocode-tools/intro/'},
    ],
    workshop: {title: '30 分钟搭一个 7×24 微信/飞书每日情报 Bot', href: '/docs/workshops/bot-daily-radar/intro/'},
  },
  {
    key: 'ecommerce',
    categoryLabel: '营销、运营与增长',
    title: '获客与转化提效：去 AI 味爆款图文、广告素材裂变与投放 ROI 复盘',
    pain: '小红书公众号写出来浓浓机器味没流量、测广告素材成本高速度慢、算不清含退货率与成本的真实 ROI。',
    stack: [
      {role: '内容营销与私域转化', tools: '个人人设语气卡 + 爆款选题雷达 + 高价值引流资料包 + 企微跟进 SOP'},
      {role: '视觉与投放素材裂变', tools: '商品/用户差评挖卖点 + 主图与详情页批量出图 + 广告素材 1 裂变 20'},
      {role: '投放复盘与深度调研', tools: 'Deep Research 竞品分析 + AI 核算保本投产线自动揪出空耗计划'},
    ],
    pitfall: '营销文案与产品宣传必须建立“事实库”，禁止 AI 编造功效参数与夸大极限词，严格避开广告法与平台违禁红线。',
    books: [
      {title: 'AI 内容营销、小红书/公众号与私域', href: '/docs/ai-content-marketing/intro/'},
      {title: 'AI 广告视觉、素材裂变与投放复盘', href: '/docs/ai-ecommerce-ads/intro/'},
    ],
    workshop: {title: '30 分钟用 Deep Research 产出带数据出处的行业竞品调研报告', href: '/docs/workshops/ai-deep-research-report/intro/'},
  },
  {
    key: 'workflow',
    categoryLabel: '协同、知识库与管理',
    title: '团队提效与经验沉淀：飞书多维表格自动化、可溯源知识库与管理 SOP',
    pain: '收藏夹几百篇文章全吃灰、团队经验全在老员工脑子里、每天催进度收日报累垮、客户跟进和回款总滞后。',
    stack: [
      {role: '飞书协同自动化', tools: '飞书多维表格 AI 字段（零代码首选）+ 逾期自动提醒卡片 + 线上看板'},
      {role: '可溯源知识库', tools: 'NotebookLM / ima / 飞书知识库 + 带出处防幻觉问答与新人培训百科'},
      {role: '管理 SOP 与复盘', tools: '通话/会议录音自动复盘 + 岗位评分卡与简历初筛 + 现金流与经营周报'},
    ],
    pitfall: '团队知识库与简历/财务数据必须按权限分级隔离，对外演示或打卡前一律脱敏处理真实姓名、手机号与报价。',
    books: [
      {title: 'AI 与飞书零代码协同与办公自动化', href: '/docs/ai-feishu-cli/intro/'},
      {title: '打造个人与团队 AI 知识库工作台', href: '/docs/codex-knowledge-base/intro/'},
      {title: 'AI 团队管理、SOP 沉淀与经营效率', href: '/docs/ai-business-management/intro/'},
    ],
    workshop: {title: '用飞书多维表格 + AI 搭轻量客户跟进与自动提醒', href: '/docs/workshops/feishu-bitable-crm/intro/'},
  },
];

const QUICK_PATHS = [
  {
    tag: '日常 Office 办公救急',
    time: '今晚 2 小时立刻见效',
    route: 'AI 做可编辑 PPT → AI 表格洗表对账 → AI 处理 PDF 全攻略',
    cta: '先读《AI 处理 PDF 全攻略》试读',
    href: '/docs/ai-pdf/intro/',
  },
  {
    tag: '汇报视觉与音视频出片',
    time: '首周末 3 小时上手',
    route: 'AI 数据可视化与商业图表 → 商业视觉与零出镜音视频 → 短视频与数字人',
    cta: '先读《AI 数据可视化与图表》试读',
    href: '/docs/ai-data-viz/intro/',
  },
  {
    tag: '搭建工作流与 7×24 Bot',
    time: '当天跑通第一条自动化',
    route: '零技术 API 配置指南 → 零代码工作流实战 → 7×24 随身 AI Bot',
    cta: '先读《零代码 AI 工作流实战》试读',
    href: '/docs/ai-workflow/intro/',
  },
  {
    tag: '营销增长与团队协同提效',
    time: '直接用于本周业务',
    route: 'AI 内容营销与私域 → 飞书零代码协同自动化 → 团队 SOP 与经营效率',
    cta: '先读《AI 内容营销与私域》试读',
    href: '/docs/ai-content-marketing/intro/',
  },
] as const;

const FILTER_TABS: Array<{key: ScenarioKey; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>>}> = [
  {key: 'all', label: '全部场景', icon: Compass},
  {key: 'office', label: 'Office 与 PDF', icon: Briefcase},
  {key: 'media', label: '视觉与音视频', icon: Video},
  {key: 'agent', label: '工作流与 Bot', icon: Bot},
  {key: 'ecommerce', label: '营销与增长', icon: Megaphone},
  {key: 'workflow', label: '协同与管理', icon: Workflow},
];

export default function BotMapPage(): ReactNode {
  const [activeTab, setActiveTab] = useState<ScenarioKey>('all');

  const visiblePlaybooks = useMemo(
    () => (activeTab === 'all' ? SCENARIO_PLAYBOOKS : SCENARIO_PLAYBOOKS.filter((item) => item.key === activeTab)),
    [activeTab],
  );

  return (
    <Layout
      title="2026 职场 AI 工具与 Bot 选型地图（公开免费）"
      description="面向零技术职场人的免费一页 AI 办公、PDF、数据可视化、音视频剪辑、工作流与 Bot 工具选型指南，30 秒配齐黄金组合与学习路线。">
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
                  2026 职场 AI 工具与 Bot 全景
                </span>
              </div>
              <h1>2026 职场 AI 工具与 Bot 选型地图</h1>
              <p className={styles.heroLead}>
                市面上的 AI 工具每天都在刷屏：<strong>PPT/Excel/PDF 助手、图表可视化、商业修图与音视频剪辑、扣子工作流、OpenClaw / Manus / 桌面助手</strong>到底怎么选才不花冤枉钱？这一页直接按 5 大高频职场效率场景帮你配好黄金组合，并对应到全站 {TOTAL_BOOK_COUNT} 本实战小册（开放 {TOTAL_PREVIEW_COUNT} 节免费试读）。
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryBtn} href="#scenario-guide">
                  按效率场景配工具
                  <ArrowRight aria-hidden="true" />
                </a>
                <Link className={styles.secondaryBtn} to="/docs/integration/intro/">
                  <Cable aria-hidden="true" />
                  零技术 API 一页配置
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
                  <span><strong>先定高频痛点，再选工具：</strong>别为了尝鲜买 10 个会员，先拿每周最耗时的 1 件重复活（如做 PPT、洗表、提发票）跑通闭环。</span>
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>聊天框 → 工作流 → 主动 Bot 三级跳：</strong>临时任务用对话，固定流程用扣子/飞书工作流，定时巡检用 7×24 Bot。</span>
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>数据脱敏与人工核验放第一位：</strong>敏感信息先替换再喂给 AI，金额数据与对外发布前必须人工抽检复核。</span>
                </li>
              </ul>
            </aside>
          </div>
        </section>

        <main className={styles.main}>
          <section className={styles.section} aria-labelledby="bot-matrix-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.sectionEyebrow}>01 · 2026 主流 AI BOT 与自动化底座横评</p>
                <h2 id="bot-matrix-title">五大主流 AI 工具 / 数字员工怎么选？</h2>
              </div>
              <p className={styles.sectionDesc}>
                不要问“哪个 AI 最强”，关键看你需不需要处理本地电脑文件、能不能接进飞书/微信，以及零代码上手稳不稳定。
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
                <p className={styles.sectionEyebrow}>02 · 按职场效率场景配工具链</p>
                <h2 id="scenario-guide-title">对号入座：你的高频工作该怎么搭 AI 组合拳？</h2>
              </div>
              <p className={styles.sectionDesc}>
                点击下方能力模块筛选，直接拿走现成的工具搭配清单、避坑红线、对应小册与实战 Workshop。
              </p>
            </div>

            <div className={styles.filterBar} role="tablist" aria-label="职场效率场景筛选">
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
                全站共 {TOTAL_BOOK_COUNT} 本实战小册（{TOTAL_CHAPTER_COUNT} 节），每本前 2~3 节均免费开放试读，不用焦虑学不完，先挑最能立刻省时间的那一条线开干。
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
                先花 3 分钟看一页零技术配置指南把工具配好，或直接进小册目录试读 {TOTAL_PREVIEW_COUNT} 节免费实操章节；遇到安装问题可扫码进交流群。
              </p>
            </div>
            <div className={styles.bottomCtaActions}>
              <Link className={styles.primaryBtn} to="/book/">
                <Layers aria-hidden="true" />
                浏览全部 {TOTAL_BOOK_COUNT} 本实战小册
              </Link>
              <Link className={styles.secondaryBtn} to="/docs/integration/intro/">
                <Workflow aria-hidden="true" />
                免费零技术配置指南
              </Link>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}
