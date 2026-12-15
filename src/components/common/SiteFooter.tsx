import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';

import {LEGAL_LINKS, SUPPORT_EMAIL, SUPPORT_WECHAT} from '@site/src/config/site-legal';
import styles from './SiteFooter.module.css';

export default function SiteFooter(): ReactNode {
  return (
    <footer className={styles.footer} aria-label="站点页脚">
      <div className={styles.bottom}>
        <span className={styles.copyright}>© {new Date().getFullYear()} HackStart · Learn by Doing</span>
        <div className={styles.meta}>
          <nav className={styles.legalLinks} aria-label="服务条款与合规链接">
            {LEGAL_LINKS.map((item) => (
              <Link key={item.to} to={item.to}>{item.label}</Link>
            ))}
          </nav>
          <span className={styles.support}>
            售后邮箱：{SUPPORT_EMAIL} · 微信客服：{SUPPORT_WECHAT}
          </span>
        </div>
      </div>
    </footer>
  );
}
