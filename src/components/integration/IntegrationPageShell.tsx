import React, {useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Zap,
} from 'lucide-react';

import {getIntegrationNeighbors} from './integrationMenu';
import styles from './IntegrationPageShell.module.css';

export function CopyButton({value, label = '复制'}: {value: string; label?: string}): ReactNode {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted browser contexts.
    }
  }

  return (
    <button
      type="button"
      className={styles.copyBtn}
      onClick={() => void handleCopy()}
      aria-label={`复制 ${label}`}>
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span>{copied ? '已复制' : label}</span>
    </button>
  );
}

export function CodeCard({title, code}: {title: string; code: string}): ReactNode {
  return (
    <div className={styles.codeCard}>
      <div className={styles.codeHead}>
        <span className={styles.codeTitle}>{title}</span>
        <CopyButton value={code} label="复制" />
      </div>
      <pre className={styles.codePre}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function Callout({
  title,
  tone = 'info',
  children,
}: {
  title: string;
  tone?: 'info' | 'warn' | 'success';
  children: ReactNode;
}): ReactNode {
  const Icon = tone === 'warn' ? AlertTriangle : tone === 'success' ? CheckCircle2 : Info;
  return (
    <div
      className={clsx(
        styles.callout,
        tone === 'warn' && styles.calloutWarn,
        tone === 'success' && styles.calloutSuccess,
      )}>
      <Icon className={styles.calloutIcon} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function EndpointQuickBar(): ReactNode {
  return (
    <div className={styles.endpointStrip} aria-label="HackStart API 地址速查">
      <div className={styles.endpointMeta}>
        <strong>ChatGPT 桌面端 / CC Switch 专用 API 地址（不要加 /v1）</strong>
        <span>官方 Pro 20x 账号池 · 国内网络直连 · 按实际 Token 透明计费</span>
      </div>
      <div className={styles.endpointCopyBox}>
        <code>https://ip2.hackstart.org</code>
        <CopyButton value="https://ip2.hackstart.org" label="复制地址" />
      </div>
    </div>
  );
}

export default function IntegrationPageShell({
  slug,
  title,
  description,
  lead,
  showEndpointBar = false,
  children,
}: {
  slug: string;
  title: string;
  description: string;
  lead: ReactNode;
  showEndpointBar?: boolean;
  children: ReactNode;
}): ReactNode {
  const {current, prev, next} = getIntegrationNeighbors(slug);

  return (
    <Layout title={`${title} · HackStart API 接入教程`} description={description}>
      <main className={styles.page}>
        <article className={styles.article}>
          <header className={styles.header}>
            <div className={styles.kickerRow}>
              <span className={styles.groupPill}>{current?.groupTitle || 'API 接入教程'}</span>
              <span className={styles.speedPill}>
                <Zap size={13} aria-hidden="true" />
                Pro 20x 账号池 · 免鉴权直达
              </span>
            </div>
            <h1>{title}</h1>
            <p className={styles.lead}>{lead}</p>
          </header>

          <div className={styles.body}>
            {showEndpointBar && <EndpointQuickBar />}
            {children}
          </div>

          {(prev || next) && (
            <nav className={styles.pager} aria-label="接入教程上下页导航">
              {prev ? (
                <Link className={styles.pagerCard} to={prev.href}>
                  <span className={styles.pagerLabel}>
                    <ArrowLeft aria-hidden="true" />
                    上一页
                  </span>
                  <span className={styles.pagerTitle}>{prev.label}</span>
                </Link>
              ) : (
                <span className={styles.pagerSpacer} />
              )}
              {next ? (
                <Link className={clsx(styles.pagerCard, styles.pagerNext)} to={next.href}>
                  <span className={styles.pagerLabel}>
                    下一页
                    <ArrowRight aria-hidden="true" />
                  </span>
                  <span className={styles.pagerTitle}>{next.label}</span>
                </Link>
              ) : (
                <span className={styles.pagerSpacer} />
              )}
            </nav>
          )}
        </article>
      </main>
    </Layout>
  );
}

export {styles as integrationStyles};
