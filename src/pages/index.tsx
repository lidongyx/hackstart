import React, {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  Clock3,
  Cpu,
  Crown,
  FileSpreadsheet,
  KeyRound,
  Layers,
  Megaphone,
  MinusCircle,
  Sparkles,
  TrendingUp,
  Video,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';

import {
  bookCatalog,
  bookCategoryGroups,
  TOTAL_BOOK_COUNT,
  TOTAL_CHAPTER_COUNT,
  type BookCategoryKey,
} from '@site/src/lib/bookCatalog';
import {TOTAL_WORKSHOP_COUNT} from '@site/src/lib/workshops';
import {trackHackstartEvent} from '@site/src/lib/telemetry';
import styles from './home.module.css';

type OfferInfo = {
  amount_cents?: number;
};

type SimulatorScene = {
  key: string;
  label: string;
  oldTime: string;
  newTime: string;
  inputTitle: string;
  inputDesc: string;
  engineLabel: string;
  outputTitle: string;
  outputDesc: string;
  deliverables: string[];
};

const SIMULATOR_SCENES: readonly SimulatorScene[] = [
  {
    key: 'office',
    label: '汇报与文档',
    oldTime: '传统手工 4 小时',
    newTime: 'AI 交付 15 分钟',
    inputTitle: '原始素材输入',
    inputDesc: '1 小时会议录音 + 零散部门文档 + 临时汇报需求',
    engineLabel: 'AI 结论拆解 · 版式约束 · 去机器味',
    outputTitle: '直接可用成品',
    outputDesc: '输出结论先行大纲、可编辑 PPTX 汇报稿与带责任人行动台账',
    deliverables: ['可编辑 PPTX', '会议行动纪要', '高分周报述职'],
  },
  {
    key: 'data',
    label: '表格与 PDF',
    oldTime: '传统核对 1 整天',
    newTime: 'AI 批处理 10 分钟',
    inputTitle: '高频票据与脏表',
    inputDesc: '50 份扫描版 PDF 发票回单 + 多张跨部门 Excel 流水表',
    engineLabel: '批量字段抽取 · 自动合表对账 · 总量校验',
    outputTitle: '零差错台账与看板',
    outputDesc: '一键归集标准 Excel 台账，同步生成可筛选交互式 HTML 经营看板',
    deliverables: ['PDF 批量提数', '跨表自动对账', '一页经营看板'],
  },
  {
    key: 'media',
    label: '视觉与视频',
    oldTime: '外包排期 3–5 天',
    newTime: '自建工坊 30 分钟',
    inputTitle: '内容与宣传需求',
    inputDesc: '产品卖点表 + 培训 PPT + 多平台封面与短视频任务',
    engineLabel: '外部音图视频 API · 风格锁定 · 批量合成',
    outputTitle: '统一画风素材矩阵',
    outputDesc: '零 PS / 剪辑基础产出商业海报、多语种自然配音与数字人口播成片',
    deliverables: ['品牌主图套图', 'PPT 转配音视频', '短视频切片矩阵'],
  },
  {
    key: 'bot',
    label: '运营与 Bot',
    oldTime: '每天重复 2 小时',
    newTime: '7×24 自动运转',
    inputTitle: '日常巡检与协同',
    inputDesc: '多店铺竞品巡检 + 飞书客户跟进 + 每日行业情报汇总',
    engineLabel: '桌面 Agent · 指纹浏览器 MCP · 随身 Bot',
    outputTitle: '无人值守持续交付',
    outputDesc: '每天定时抓取整理并推送低噪群卡片，外出时用手机也能远程派活',
    deliverables: ['每日情报早报', '飞书到期提醒', '多店合规巡检'],
  },
];

const CAPABILITY_MARQUEE = [
  '可编辑 PPTX 交付',
  'Excel 洗表与自动对账',
  '百页 PDF 批量提数',
  'AI Agent 权限与底座',
  'Codex Skydive 桌面操控',
  'GitHub 高赞 Skill & MCP',
  '交互式 HTML 经营看板',
  '外部音图视频 API 工具台',
  '云端 GPU 与开源部署',
  '指纹浏览器 + MCP 巡店',
  '去 AI 味爆款内容与私域',
  '飞书多维表格自动化',
  '可溯源 AI 知识库工作台',
  '7×24 随身数字员工 Bot',
  '零代码报价器与落地页',
  '团队 SOP 与经营复盘',
] as const;

type WorkplaceRole = {
  key: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  oldTitle: string;
  oldPoints: string[];
  newTitle: string;
  newPoints: string[];
  outcomeHint: string;
  bookLink: {label: string; to: string};
  workshopLink: {label: string; to: string};
};

const WORKPLACE_ROLES: readonly WorkplaceRole[] = [
  {
    key: 'office',
    label: '白领办公 / 汇报管理',
    icon: Briefcase,
    oldTitle: '被 PPT、表格、PDF 与会议纪要拖进无休止加班',
    oldPoints: [
      '每次汇报都要从零调排版、找配图，改一版逻辑重做半天 PPT',
      '面对几十张格式不一的 Excel 与扫描 PDF，靠手工复制粘贴极易出错',
      '开完会整理逐字稿、写周报与季度述职，耗掉大量高价值思考时间',
    ],
    newTitle: '建立可复用的 AI 办公流水线，把 80% 机械劳动交给 AI',
    newPoints: [
      '用结构化大纲与版式规范直接生成可编辑 PPTX，把精力聚焦在观点决策',
      '批量完成 PDF 发票提取、百页合同条款溯源风险初筛与 Excel 总量对账',
      '1 小时会议录音 5 分钟转为“已拍板结论 + 责任人截止日”行动台账',
    ],
    outcomeHint: '推荐路径：Office 与 PDF 四件套小册 + 6 个办公提效 Workshop',
    bookLink: {label: '查看 Office 与 PDF 小册', to: '/book/?category=office'},
    workshopLink: {label: '查看办公实战 Workshop', to: '/workshop/'},
  },
  {
    key: 'marketing',
    label: '市场 / 内容 / 视觉视频',
    icon: Video,
    oldTitle: '内容产能卡在“不会设计、不会剪辑、文案机器味重”',
    oldPoints: [
      '单靠网页聊天框写文案，满屏套话没流量，还要一遍遍手动改写',
      '做海报、图表、配音视频依赖设计或外包，排期慢、单次成本高',
      '网页生图生视频排队慢，批量出 20 组测款素材只能逐条手点',
    ],
    newTitle: '一人掌握全链路商业视觉、音视频与外部 API 批量工坊',
    newPoints: [
      '结合去 AI 味工作法与人设规范，批量产出小红书图文、公众号与私域钩子',
      '零 PS/剪辑基础制作商业图表大屏、品牌主图套图与合规数字人口播视频',
      '零代码让 AI 对接外部音图视频 API 与云端 GPU，搭建团队级批量生产工作台',
    ],
    outcomeHint: '推荐路径：视觉音视频与算力 5 本小册 + 音视频/API Workshop',
    bookLink: {label: '查看视觉与音视频小册', to: '/book/?category=media'},
    workshopLink: {label: '查看视觉/API Workshop', to: '/workshop/'},
  },
  {
    key: 'ecommerce',
    label: '电商 / 运营 / 销售增长',
    icon: Megaphone,
    oldTitle: '多店铺巡检、竞品拆解与客户跟进全靠人力硬扛',
    oldPoints: [
      '多平台多账号每日人工切号巡店查差评，既耗时又担心环境关联风险',
      '投放复盘只看平台表面 ROI，算不清退货与隐性成本导致越投越亏',
      '销售拜访前背调零散、通话复盘停留在口头，销冠话术难以复制给新人',
    ],
    newTitle: '用指纹浏览器 + AI MCP 与运营 SOP，把个人经验变成团队系统',
    newPoints: [
      '用指纹浏览器隔离环境 + MCP/Local API 合规巡店、22 维评论挖痛点',
      '打通商品主图裂变、广告钩子批量测款与含退货毛利的真实 ROI 复盘',
      '10 分钟生成客户背调简报、通话诊断与飞书多维表格商机到期提醒',
    ],
    outcomeHint: '推荐路径：电商增长与飞书管理 6 本小册 + 9 个业务实战 Workshop',
    bookLink: {label: '查看电商与增长小册', to: '/book/?category=ecommerce'},
    workshopLink: {label: '查看增长实战 Workshop', to: '/workshop/'},
  },
  {
    key: 'leader',
    label: '管理者 / 超级个体',
    icon: Bot,
    oldTitle: 'AI 关掉网页就停工，团队知识散落在每个人的脑子里',
    oldPoints: [
      '每天重复在对话框复制同一套提示词，无法沉淀为自动化流程',
      '收藏夹几百篇资料吃灰，新人入职、流程交接全靠老员工口口相传',
      '想做交互报价器、客户测评页或内部小工具，总要等研发排期',
    ],
    newTitle: '把 AI 升级为 7×24 随身数字员工、可溯源知识库与零代码工具',
    newPoints: [
      '配齐桌面 Agent 权限、GitHub 高赞 Skill/MCP 与手机远控，真正解放双手',
      '用扣子/Dify/n8n 与随身 Bot 跑通每日情报早报、工单分流与待办催办',
      '30 分钟零代码做出交互报价器与营销页，同时搭起可溯源团队知识库',
    ],
    outcomeHint: '推荐路径：Agent 底座 + 工作流 Bot + 协同管理小册与对应 Workshop',
    bookLink: {label: '查看 Agent 与 Bot 小册', to: '/book/?category=agent'},
    workshopLink: {label: '查看自动化 Workshop', to: '/workshop/'},
  },
];

const FEATURED_WORKSHOPS = [
  {
    category: 'Office 与 PDF',
    minutes: 60,
    title: '60 分钟用 AI 做出可编辑汇报 PPT',
    output: '交付成果：结论先行大纲 + 10–12 页可直接修改字体的专业 PPTX 汇报稿。',
    to: '/docs/workshops/ai-ppt-pitch-deck/intro/',
  },
  {
    category: 'Office 与 PDF',
    minutes: 45,
    title: '10 分钟批量提取 50 份 PDF 发票与回单入 Excel',
    output: '交付成果：标准报销台账 Excel + 金额总量守恒校验与重号异常标记。',
    to: '/docs/workshops/ai-pdf-invoice-batch/intro/',
  },
  {
    category: 'Agent 底座与 Skill/MCP',
    minutes: 60,
    title: '用 Codex + Skydive 接管电脑桌面与浏览器完成跨软件日报',
    output: '交付成果：划定安全审批边界，跑通跨网页采集并生成本地工作日报。',
    to: '/docs/workshops/codex-skydive-desktop-browser/intro/',
  },
  {
    category: '模型 API 与 GPU 算力',
    minutes: 60,
    title: '30 分钟用 AI 调外部 API 做一个批量生图与图生视频工作台',
    output: '交付成果：支持 CSV 批量上传、预算熔断与费用台账的本地网页工具台。',
    to: '/docs/workshops/ai-media-api-batch-studio/intro/',
  },
  {
    category: '工作流与 Bot',
    minutes: 60,
    title: '30 分钟搭一个 7×24 微信 / 飞书每日情报 Bot',
    output: '交付成果：自动抓取行业与竞品动态、每日定时推送低噪群卡片的数字助理。',
    to: '/docs/workshops/bot-daily-radar/intro/',
  },
  {
    category: '电商、营销与团队管理',
    minutes: 60,
    title: '用指纹浏览器 + AI MCP 搭一套多店铺隔离与每日合规巡检流程',
    output: '交付成果：多环境隔离配置 + 公开页巡检汇总与人工放行审批闸门。',
    to: '/docs/workshops/fingerprint-browser-mcp-audit/intro/',
  },
] as const;

const HOME_FAQS = [
  {
    q: '完全不懂代码、不是程序员，能跟着学下来吗？',
    a: '可以。HackStart 面向的就是职场白领、运营、市场、销售、电商、财务与团队管理者，全套小册与 Workshop 均采用零代码或大白话指挥 AI 的方式落地，跳过晦涩术语，直接聚焦真实业务交付。',
  },
  {
    q: '永久会员一次开通包含哪些内容？后续更新还收费吗？',
    a: `一次开通永久有效，完整解锁当前全部 ${TOTAL_BOOK_COUNT} 本系统实战小册（${TOTAL_CHAPTER_COUNT} 节）、${TOTAL_WORKSHOP_COUNT} 个实战 Workshop、社区打卡交流以及后续同系列新增职场 AI 小册与工坊内容，无需按年续费。`,
  },
  {
    q: '平时工作很忙，没有大块时间怎么学最有效？',
    a: '不需要按顺序从第 1 本刷到第 22 本。直接针对你本周最耗时间的一件事（例如汇报 PPT、Excel 对账、PDF 提数或飞书协同），挑 1 本主修小册 + 1 个 45–60 分钟 Workshop，当天就能把时间省回来。',
  },
  {
    q: '支持哪些开通方式？永久会员和 API 余额是一样的吗？',
    a: '支持微信支付在线即时开通，也支持通过兑换码 3 秒激活。永久会员权益专用于解锁 HackStart 全站小册与 Workshop 课程体系，与 HackStart 中转 API 调用余额各自独立管理。',
  },
] as const;

function pillarIcon(key: BookCategoryKey) {
  if (key === 'foundation') return Cpu;
  if (key === 'office') return FileSpreadsheet;
  if (key === 'media') return Video;
  if (key === 'agent') return Bot;
  if (key === 'ecommerce') return Megaphone;
  return Workflow;
}

function formatPriceCents(cents: number | null): string {
  if (!cents || cents <= 0) return '';
  const yuan = cents / 100;
  return Number.isInteger(yuan) ? `¥${yuan}` : `¥${yuan.toFixed(2)}`;
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}): ReactNode {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<'idle' | 'hidden' | 'visible'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      return undefined;
    }
    setState('hidden');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('visible');
          observer.disconnect();
        }
      },
      {threshold: 0.1, rootMargin: '0px 0px -28px 0px'},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={clsx(
        styles.reveal,
        state === 'hidden' && styles.revealHidden,
        state === 'visible' && styles.revealVisible,
        className,
      )}
      style={delay ? ({'--reveal-delay': `${delay}ms`} as React.CSSProperties) : undefined}>
      {children}
    </div>
  );
}

export default function HomePage(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const offerApiUrl = typeof siteConfig.customFields?.membershipOfferApiUrl === 'string'
    ? siteConfig.customFields.membershipOfferApiUrl
    : '';

  const [priceCents, setPriceCents] = useState<number | null>(null);
  const [simIndex, setSimIndex] = useState(0);
  const [simPaused, setSimPaused] = useState(false);
  const [roleKey, setRoleKey] = useState<string>(WORKPLACE_ROLES[0].key);

  useEffect(() => {
    if (!offerApiUrl) return undefined;
    let mounted = true;
    const controller = new AbortController();
    fetch(offerApiUrl, {headers: {Accept: 'application/json'}, signal: controller.signal})
      .then((res) => (res.ok ? res.json() as Promise<OfferInfo> : null))
      .then((payload) => {
        if (mounted && payload && Number(payload.amount_cents) > 0) {
          setPriceCents(Number(payload.amount_cents));
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [offerApiUrl]);

  useEffect(() => {
    if (simPaused || typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setSimIndex((prev) => (prev + 1) % SIMULATOR_SCENES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [simPaused]);

  const activeScene = SIMULATOR_SCENES[simIndex] || SIMULATOR_SCENES[0];
  const activeRole = useMemo(
    () => WORKPLACE_ROLES.find((item) => item.key === roleKey) || WORKPLACE_ROLES[0],
    [roleKey],
  );

  const pillars = useMemo(
    () =>
      bookCategoryGroups.map((group) => {
        const items = bookCatalog.filter((book) => book.categoryKey === group.key);
        const chapterTotal = items.reduce((sum, item) => sum + item.chapterCount, 0);
        return {
          ...group,
          books: items,
          chapterTotal,
        };
      }),
    [],
  );

  const displayPrice = formatPriceCents(priceCents);

  return (
    <Layout
      title="HackStart · AI 时代职场办公与实战成长会员平台"
      description={`专为职场白领与业务骨干打造的 AI 实战成长体系：${TOTAL_BOOK_COUNT} 本系统实战小册（${TOTAL_CHAPTER_COUNT} 节）与 ${TOTAL_WORKSHOP_COUNT} 个动手 Workshop，助力一次掌握 AI 办公、Agent、工作流与业务增长核心技能。`}>
      <div className={styles.page}>
        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroBackdrop} aria-hidden="true">
            <div className={styles.heroGrid} />
            <div className={styles.heroOrbOne} />
            <div className={styles.heroOrbTwo} />
          </div>

          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <div className={styles.eyebrowPill}>
                <span className={styles.liveDot} aria-hidden="true" />
                <span>2026 职场 AI 实战体系 · HackStart 永久会员</span>
              </div>

              <h1>
                AI 时代，真正拉开职场差距的
                <br />
                <span className={styles.heroAccent}>不是会不会聊天，而是会不会交付结果</span>
              </h1>

              <p className={styles.heroLead}>
                PPT 汇报、Excel 对账、百页 PDF 提数、会议纪要、视觉与短视频、多店巡检与飞书协同——传统白领按小时堆出来的日常技能，正在被新一代 <strong>AI Agent、工作流与随身 Bot</strong> 重新定义。HackStart 用 <strong>{TOTAL_BOOK_COUNT} 本系统小册</strong> 与 <strong>{TOTAL_WORKSHOP_COUNT} 个实战 Workshop</strong>，助零技术职场人把 AI 变成每天稳稳省时间、提产出、强竞争力的硬实力。
              </p>

              <div className={styles.heroActions}>
                <Link
                  className={styles.primaryCta}
                  to="/membership/"
                  onClick={() => trackHackstartEvent('cta_click', {path: '/#hero-membership'})}>
                  <Crown aria-hidden="true" />
                  <span>立即开通永久会员</span>
                  {displayPrice && <span className={styles.priceBadgeInline}>{displayPrice} / 永久</span>}
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link
                  className={styles.secondaryCta}
                  to="/book/"
                  onClick={() => trackHackstartEvent('cta_click', {path: '/#hero-books'})}>
                  <BookOpen aria-hidden="true" />
                  <span>浏览 {TOTAL_BOOK_COUNT} 本小册目录</span>
                </Link>
              </div>

              <div className={styles.heroStats}>
                <div className={styles.heroStat}>
                  <strong>{TOTAL_BOOK_COUNT} 本 / {TOTAL_CHAPTER_COUNT} 节</strong>
                  <span>全场景职场 AI 系统小册</span>
                </div>
                <div className={styles.heroStat}>
                  <strong>{TOTAL_WORKSHOP_COUNT} 个工坊</strong>
                  <span>45–75 分钟动手做出成品</span>
                </div>
                <div className={styles.heroStat}>
                  <strong>永久有效</strong>
                  <span>一次加入，持续同步更新</span>
                </div>
              </div>
            </div>

            {/* Interactive Animated Pipeline Showcase (Zero Images) */}
            <aside
              className={styles.simulator}
              aria-label="AI 职场提效工作流演示"
              onMouseEnter={() => setSimPaused(true)}
              onMouseLeave={() => setSimPaused(false)}>
              <div className={styles.simHeader}>
                <span className={styles.simDots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className={styles.simTitle}>WORKPLACE AI PIPELINE</span>
              </div>

              <div className={styles.simTabs} role="tablist" aria-label="职场效率场景演示切换">
                {SIMULATOR_SCENES.map((scene, index) => {
                  const active = index === simIndex;
                  return (
                    <button
                      key={scene.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={clsx(styles.simTab, active && styles.simTabActive)}
                      onClick={() => setSimIndex(index)}>
                      {scene.label}
                      {active && !simPaused && <span key={`${scene.key}-${simIndex}`} className={styles.simTabBar} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              <div key={activeScene.key} className={styles.simBody}>
                <div className={styles.simStage}>
                  <div className={styles.simStageHead}>
                    <span className={styles.simStageTag}>
                      <Clock3 aria-hidden="true" />
                      {activeScene.inputTitle}
                    </span>
                    <span className={styles.simTimeOld}>{activeScene.oldTime}</span>
                  </div>
                  <p>{activeScene.inputDesc}</p>
                </div>

                <div className={styles.simConnector} aria-hidden="true">
                  <div className={styles.simConnectorTrack}>
                    <div className={styles.simConnectorBeam} />
                  </div>
                  <span className={styles.simConnectorLabel}>{activeScene.engineLabel}</span>
                </div>

                <div className={clsx(styles.simStage, styles.simStageResult)}>
                  <div className={styles.simStageHead}>
                    <span className={styles.simStageTag}>
                      <Zap aria-hidden="true" />
                      {activeScene.outputTitle}
                    </span>
                    <span className={styles.simTimeNew}>{activeScene.newTime}</span>
                  </div>
                  <p>{activeScene.outputDesc}</p>
                  <div className={styles.simChips}>
                    {activeScene.deliverables.map((item) => (
                      <span key={item}>
                        <Check aria-hidden="true" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Infinite Pure-CSS Capability Marquee */}
        <div className={styles.marqueeWrap} aria-label="覆盖的职场 AI 技能方向">
          <div className={styles.marqueeTrack}>
            {[...CAPABILITY_MARQUEE, ...CAPABILITY_MARQUEE].map((label, idx) => (
              <span key={`${label}-${idx}`} className={styles.marqueeItem}>
                <span className={styles.marqueeDot} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Section 2: AI Impact on White-Collar & Office Skills */}
        <section className={styles.section} aria-labelledby="impact-heading">
          <Reveal>
            <div className={styles.sectionHead}>
              <div className={styles.sectionHeadCopy}>
                <p className={styles.kicker}>
                  <TrendingUp aria-hidden="true" />
                  WORKPLACE SKILL SHIFT
                </p>
                <h2 id="impact-heading">AI 正在重写白领与办公岗位的核心技能标准</h2>
                <p className={styles.sectionLead}>
                  过去拼的是熟练度与加班时长，今天拼的是谁能把高频办公任务拆成稳定可复用的 AI 工作流。按你的岗位角色切换查看真实能力分水岭：
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={60}>
            <div className={styles.roleTabs} role="tablist" aria-label="职场岗位切换">
              {WORKPLACE_ROLES.map((role) => {
                const Icon = role.icon;
                const active = role.key === activeRole.key;
                return (
                  <button
                    key={role.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={clsx(styles.roleTab, active && styles.roleTabActive)}
                    onClick={() => setRoleKey(role.key)}>
                    <Icon aria-hidden="true" />
                    <span>{role.label}</span>
                  </button>
                );
              })}
            </div>

            <div key={activeRole.key} className={styles.rolePanel}>
              <article className={styles.compareCard}>
                <span className={clsx(styles.compareBadge, styles.compareBadgeOld)}>传统手工模式</span>
                <h3>{activeRole.oldTitle}</h3>
                <ul className={styles.compareList}>
                  {activeRole.oldPoints.map((point) => (
                    <li key={point}>
                      <MinusCircle className={styles.iconMuted} aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className={clsx(styles.compareCard, styles.compareCardAfter)}>
                <span className={clsx(styles.compareBadge, styles.compareBadgeNew)}>AI 时代高杠杆工作流</span>
                <h3>{activeRole.newTitle}</h3>
                <ul className={styles.compareList}>
                  {activeRole.newPoints.map((point) => (
                    <li key={point}>
                      <CheckCircle2 className={styles.iconSuccess} aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <div className={styles.roleFooterBar}>
              <div className={styles.roleFooterCopy}>
                <Sparkles aria-hidden="true" />
                <span><strong>{activeRole.outcomeHint}</strong></span>
              </div>
              <div className={styles.roleFooterLinks}>
                <Link className={styles.inlineAction} to={activeRole.bookLink.to}>
                  {activeRole.bookLink.label}
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link className={styles.inlineAction} to={activeRole.workshopLink.to}>
                  {activeRole.workshopLink.label}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Section 3: 22 Systematic Booklets */}
        <div className={styles.sectionAlt}>
          <section className={styles.section} aria-labelledby="books-heading">
            <Reveal>
              <div className={styles.sectionHead}>
                <div className={styles.sectionHeadCopy}>
                  <p className={styles.kicker}>
                    <BookOpen aria-hidden="true" />
                    SYSTEMATIC BOOKLETS · {TOTAL_BOOK_COUNT} 本 / {TOTAL_CHAPTER_COUNT} 节
                  </p>
                  <h2 id="books-heading">22 本系统实战小册，覆盖 6 大职场核心能力支柱</h2>
                  <p className={styles.sectionLead}>
                    不是碎片化的提示词合集，而是围绕“底座装机 → 文档办公 → 视觉算力 → 自动工作流 → 电商增长 → 团队管理”完整编排的方法论与实操手册，按痛点随取随用。
                  </p>
                </div>
                <Link className={styles.sectionMoreLink} to="/book/">
                  <span>查看全部 {TOTAL_BOOK_COUNT} 本小册</span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <div className={styles.pillarGrid}>
              {pillars.map((pillar, idx) => {
                const Icon = pillarIcon(pillar.key);
                return (
                  <Reveal key={pillar.key} delay={idx * 55}>
                    <Link className={styles.pillarCard} to={`/book/?category=${pillar.key}`}>
                      <div className={styles.pillarTop}>
                        <span className={clsx(styles.pillarIcon, styles[`tone_${pillar.tone}`])}>
                          <Icon aria-hidden="true" />
                        </span>
                        <span className={styles.pillarMeta}>
                          {pillar.books.length} 本 · {pillar.chapterTotal} 节
                        </span>
                      </div>
                      <h3>{pillar.label}</h3>
                      <p className={styles.pillarDesc}>{pillar.description}</p>
                      <ul className={styles.pillarBooks}>
                        {pillar.books.slice(0, 3).map((book) => (
                          <li key={book.code}>{book.title}</li>
                        ))}
                      </ul>
                      <span className={styles.pillarFoot}>
                        <span>查看本方向全部小册</span>
                        <ArrowRight aria-hidden="true" />
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </section>
        </div>

        {/* Section 4: 36 Hands-on Workshops */}
        <section className={styles.section} aria-labelledby="workshops-heading">
          <Reveal>
            <div className={styles.sectionHead}>
              <div className={styles.sectionHeadCopy}>
                <p className={styles.kicker}>
                  <Wrench aria-hidden="true" />
                  HANDS-ON WORKSHOPS · {TOTAL_WORKSHOP_COUNT} 个实战工坊
                </p>
                <h2 id="workshops-heading">光看文章学不会：用 36 个实战 Workshop 做出真实成果</h2>
                <p className={styles.sectionLead}>
                  每个 Workshop 锁定一个职场高频难题，45–75 分钟带你从 0 到 1 交付可复用成品，并配套任务清单与社区打卡复盘，真正把方法变成肌肉记忆。
                </p>
              </div>
              <Link className={styles.sectionMoreLink} to="/workshop/">
                <span>浏览全部 {TOTAL_WORKSHOP_COUNT} 个 Workshop</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={50}>
            <div className={styles.loopStrip}>
              <div className={styles.loopStep}>
                <span className={styles.loopNum}>01</span>
                <div>
                  <strong>选定本周最痛任务</strong>
                  <p>从汇报、对账、PDF 提数、视觉视频、巡店或飞书协同中挑选 1 个具体场景。</p>
                </div>
              </div>
              <div className={styles.loopStep}>
                <span className={styles.loopNum}>02</span>
                <div>
                  <strong>45–75 分钟跟练交付</strong>
                  <p>对照小册原理与工坊步骤，边操作边验证，当天直接做出能用于工作的成品。</p>
                </div>
              </div>
              <div className={styles.loopStep}>
                <span className={styles.loopNum}>03</span>
                <div>
                  <strong>沉淀资产与社区复盘</strong>
                  <p>把跑通的指令、Skill 与工作流固化成团队 SOP，并在社区交流持续迭代。</p>
                </div>
              </div>
            </div>
          </Reveal>

          <div className={styles.workshopGrid}>
            {FEATURED_WORKSHOPS.map((workshop, idx) => (
              <Reveal key={workshop.title} delay={idx * 50}>
                <Link className={styles.workshopCard} to={workshop.to}>
                  <div className={styles.workshopHead}>
                    <span className={styles.workshopCat}>{workshop.category}</span>
                    <span className={styles.workshopTime}>约 {workshop.minutes} 分钟</span>
                  </div>
                  <h3>{workshop.title}</h3>
                  <p className={styles.workshopOutput}>{workshop.output}</p>
                  <span className={styles.workshopFooter}>
                    <span>查看工坊指南</span>
                    <ArrowRight aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Section 5: Permanent Membership Conversion */}
        <div className={styles.sectionAlt}>
          <section className={styles.section} id="membership-offer" aria-labelledby="membership-heading">
            <Reveal>
              <div className={styles.membershipBox}>
                <div className={styles.membershipLeft}>
                  <p className={styles.kicker}>
                    <Crown aria-hidden="true" />
                    HACKSTART PERMANENT MEMBERSHIP
                  </p>
                  <h2 id="membership-heading">一次加入 HackStart 永久会员，把整套职场 AI 能力带回家</h2>
                  <p className={styles.membershipSub}>
                    不用到处买零散的拼凑课程，也不用担心按年续费压力。一次开通，永久解锁全站持续迭代的职场 AI 小册、Workshop 与会员交流体系。
                  </p>
                  <ul className={styles.benefitList}>
                    <li>
                      <span className={styles.benefitIcon} aria-hidden="true"><Check /></span>
                      <div>
                        <strong>全量畅读 {TOTAL_BOOK_COUNT} 本实战小册（{TOTAL_CHAPTER_COUNT} 节完整正文）</strong>
                        <span>涵盖 Agent 底座与 Skill/MCP、Office 与 PDF、视觉音视频与算力、工作流与 Bot、电商运营及团队管理。</span>
                      </div>
                    </li>
                    <li>
                      <span className={styles.benefitIcon} aria-hidden="true"><Check /></span>
                      <div>
                        <strong>全部 {TOTAL_WORKSHOP_COUNT} 个实战 Workshop 与任务打卡体系</strong>
                        <span>带详细步骤、安全脱敏规范、验收标准与成果提交记录，边学边落地到日常工作。</span>
                      </div>
                    </li>
                    <li>
                      <span className={styles.benefitIcon} aria-hidden="true"><Check /></span>
                      <div>
                        <strong>一次付费永久有效，后续同系列新增内容自动解锁</strong>
                        <span>随 AI 工具与实战方法演进持续扩充内容，阶梯定价，早加入永久锁定权益。</span>
                      </div>
                    </li>
                    <li>
                      <span className={styles.benefitIcon} aria-hidden="true"><Check /></span>
                      <div>
                        <strong>专属学员交流群与实战社区支持</strong>
                        <span>在社区交流工作流模板、踩坑复盘与工具选型，告别一个人盲目摸索。</span>
                      </div>
                    </li>
                  </ul>
                </div>

                <aside className={styles.offerCard} aria-label="永久会员定价与开通">
                  <div>
                    <span className={styles.offerBadge}>
                      <Crown aria-hidden="true" />
                      永久会员 · 一次开通
                    </span>
                    <div className={styles.offerPriceRow}>
                      <span className={styles.offerPrice}>{displayPrice || '永久会员'}</span>
                      {displayPrice && <span className={styles.offerUnit}>/ 永久有效</span>}
                    </div>
                    <p className={styles.offerNote}>
                      阶梯定价，随课程与工坊库扩充持续上调；支持微信支付在线即时生效或兑换码 3 秒激活。
                    </p>
                    <div className={styles.offerHighlights}>
                      <span>{TOTAL_BOOK_COUNT} 本系统小册</span>
                      <span>{TOTAL_CHAPTER_COUNT} 节实战正文</span>
                      <span>{TOTAL_WORKSHOP_COUNT} 个实战工坊</span>
                      <span>永久持续更新</span>
                    </div>
                  </div>

                  <div>
                    <div className={styles.offerActions}>
                      <Link
                        className={clsx(styles.primaryCta, styles.offerPrimaryBtn)}
                        to="/membership/"
                        onClick={() => trackHackstartEvent('cta_click', {path: '/#offer-membership'})}>
                        <Crown aria-hidden="true" />
                        <span>立即开通永久会员</span>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                      <Link className={styles.offerSecondaryLink} to="/membership/#redeem">
                        <KeyRound size={15} aria-hidden="true" />
                        <span>已有兑换码？前往 3 秒激活</span>
                      </Link>
                    </div>
                    <p className={styles.offerGuarantee}>
                      支持微信支付 · 开通后立即解锁全站会员小册与 Workshop
                    </p>
                  </div>
                </aside>
              </div>
            </Reveal>
          </section>
        </div>

        {/* Section 6: FAQ & Final Banner */}
        <section className={styles.section} aria-labelledby="faq-heading">
          <Reveal>
            <div className={styles.sectionHead}>
              <div className={styles.sectionHeadCopy}>
                <p className={styles.kicker}>
                  <Layers aria-hidden="true" />
                  COMMON QUESTIONS
                </p>
                <h2 id="faq-heading">加入前大家最常问的 4 个问题</h2>
              </div>
            </div>
          </Reveal>

          <div className={styles.faqGrid}>
            {HOME_FAQS.map((item, idx) => (
              <Reveal key={item.q} delay={idx * 50}>
                <article className={styles.faqCard}>
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={80}>
            <div className={styles.finalBanner}>
              <div>
                <h2>别等旧工作方式被淘汰，今天就把 AI 变成你的日常杠杆</h2>
                <p>
                  一次加入 HackStart 永久会员，用系统小册搭起知识框架，用实战 Workshop 做出可交付成果，抢占 AI 时代的职场先发优势。
                </p>
              </div>
              <div className={styles.finalBannerActions}>
                <Link
                  className={styles.finalLightBtn}
                  to="/membership/"
                  onClick={() => trackHackstartEvent('cta_click', {path: '/#bottom-membership'})}>
                  <Crown size={16} aria-hidden="true" />
                  <span>开通永久会员</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link className={styles.finalGhostBtn} to="/workshop/">
                  <Wrench size={15} aria-hidden="true" />
                  <span>先看 Workshop 目录</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </Layout>
  );
}
