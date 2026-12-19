export type IntegrationIconKey =
  | 'sparkles'
  | 'zap'
  | 'monitor'
  | 'key'
  | 'download'
  | 'sliders'
  | 'check'
  | 'smartphone'
  | 'shield';

export type IntegrationPageItem = {
  readonly slug: string;
  readonly href: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly groupKey: string;
  readonly groupTitle: string;
  readonly icon: IntegrationIconKey;
};

export type IntegrationMenuGroup = {
  readonly key: string;
  readonly title: string;
  readonly items: readonly IntegrationPageItem[];
};

export const INTEGRATION_MENU_GROUPS: readonly IntegrationMenuGroup[] = [
  {
    key: 'guide-why',
    title: '接入准备与核心原理',
    items: [
      {
        slug: 'index',
        href: '/integration/',
        label: '接入总览与核心地址',
        shortLabel: '接入总览',
        description: '4 步跑通 ChatGPT 桌面端 + CC Switch + HackStart Pro 20x 中转 API。',
        groupKey: 'guide-why',
        groupTitle: '接入准备与核心原理',
        icon: 'sparkles',
      },
      {
        slug: 'why-relay-api',
        href: '/integration/why-relay-api/',
        label: '为什么推荐中转 API（Pro 20x）',
        shortLabel: '为什么推荐中转 API',
        description: '讲透官方 ChatGPT Pro 20x 账号池优势、稳定性与按量计费性价比。',
        groupKey: 'guide-why',
        groupTitle: '接入准备与核心原理',
        icon: 'zap',
      },
      {
        slug: 'why-desktop-ccswitch',
        href: '/integration/why-desktop-ccswitch/',
        label: '为什么推荐 ChatGPT 桌面端与 CC Switch',
        shortLabel: '为什么推荐桌面端与 CCS',
        description: '对比网页版与桌面端原生 Agent 能力，以及 CC Switch 零门槛切源优势。',
        groupKey: 'guide-why',
        groupTitle: '接入准备与核心原理',
        icon: 'monitor',
      },
    ],
  },
  {
    key: 'api-steps',
    title: 'API 接入四步实操',
    items: [
      {
        slug: 'step-1-register',
        href: '/integration/step-1-register/',
        label: '第 1 步：注册 API 站点与创建 Key',
        shortLabel: '第 1 步：注册 API 站点',
        description: '邮箱注册 HackStart 控制台、小额充值体验与创建专属分组 API Key。',
        groupKey: 'api-steps',
        groupTitle: 'API 接入四步实操',
        icon: 'key',
      },
      {
        slug: 'step-2-download-chatgpt',
        href: '/integration/step-2-download-chatgpt/',
        label: '第 2 步：下载与安装 ChatGPT 桌面端',
        shortLabel: '第 2 步：下载 ChatGPT',
        description: 'macOS（M 芯片 / Intel）与 Windows 国内加速镜像下载及首次打开注意。',
        groupKey: 'api-steps',
        groupTitle: 'API 接入四步实操',
        icon: 'download',
      },
      {
        slug: 'step-3-ccswitch',
        href: '/integration/step-3-ccswitch/',
        label: '第 3 步：CC Switch 的下载与配置',
        shortLabel: '第 3 步：CC Switch 配置',
        description: '下载 CC Switch，通过控制台一键“导入 CCS”或手动 3 项完成接入。',
        groupKey: 'api-steps',
        groupTitle: 'API 接入四步实操',
        icon: 'sliders',
      },
      {
        slug: 'step-4-chatgpt-setup',
        href: '/integration/step-4-chatgpt-setup/',
        label: '第 4 步：ChatGPT 的配置与基础事项',
        shortLabel: '第 4 步：ChatGPT 配置事项',
        description: '首次启动测试、目录权限护栏、模型档位选择、用量查看与高频排错。',
        groupKey: 'api-steps',
        groupTitle: 'API 接入四步实操',
        icon: 'check',
      },
    ],
  },
  {
    key: 'advanced-topics',
    title: '进阶远控与工具避坑',
    items: [
      {
        slug: 'remote-control',
        href: '/integration/remote-control/',
        label: 'T3 Code / Orca 国内远程控制桌面端 Agent',
        shortLabel: 'T3 Code / Orca 远程控制',
        description: '通勤外出时在国内用手机或网页远程指挥家里电脑跑桌面端 Agent 任务。',
        groupKey: 'advanced-topics',
        groupTitle: '进阶远控与工具避坑',
        icon: 'smartphone',
      },
      {
        slug: 'why-not-vscode-plugin',
        href: '/integration/why-not-vscode-plugin/',
        label: '为什么不推荐 VS Code 插件方式使用 GPT',
        shortLabel: '为何不推荐 VS Code 插件',
        description: '从协议折损、Token 虚耗、配置冲突与权限边界拆解编辑器插件痛点。',
        groupKey: 'advanced-topics',
        groupTitle: '进阶远控与工具避坑',
        icon: 'shield',
      },
    ],
  },
];

export const INTEGRATION_PAGES_FLAT: readonly IntegrationPageItem[] =
  INTEGRATION_MENU_GROUPS.flatMap((group) => group.items);

export function normalizeIntegrationPath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/docs/integration' || clean === '/docs/integration/intro' || clean === '/integration') {
    return '/integration/';
  }
  return `${clean}/`;
}

export function getIntegrationNeighbors(slug: string): {
  current: IntegrationPageItem | null;
  prev: IntegrationPageItem | null;
  next: IntegrationPageItem | null;
} {
  const index = INTEGRATION_PAGES_FLAT.findIndex((item) => item.slug === slug);
  if (index < 0) return {current: null, prev: null, next: null};
  return {
    current: INTEGRATION_PAGES_FLAT[index],
    prev: index > 0 ? INTEGRATION_PAGES_FLAT[index - 1] : null,
    next: index < INTEGRATION_PAGES_FLAT.length - 1 ? INTEGRATION_PAGES_FLAT[index + 1] : null,
  };
}
