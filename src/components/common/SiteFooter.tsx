import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {ExternalLink, MessageCircle} from 'lucide-react';

import styles from './SiteFooter.module.css';

export default function SiteFooter(): ReactNode {
  return (
    <footer className={styles.footer} aria-label="站点页脚">
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <Link className={styles.brand} to="/">
            <img src="/img/hackstart.jpeg" alt="" />
            <span>HackStart</span>
          </Link>
          <p>把 AI 办公、工作流与 Agent 放进真实职场：7 本实战小册、免费教程、Workshop 工坊与社区交流。</p>
          <Link className={styles.groupBadge} to="/qrcode">
            <MessageCircle aria-hidden="true" />
            <span>加入技术交流群 & 售后答疑</span>
          </Link>
        </div>

        <div className={styles.linkCols}>
          <div>
            <h3>免费教程库</h3>
            <ul>
              <li><Link to="/docs/integration/intro/">API 接入指引（17 篇）</Link></li>
              <li><Link to="/docs/usecase/intro/">Codex 官方与用户案例（109 篇）</Link></li>
              <li><Link to="/docs/plugin-skill-handbook/intro/">插件与技能实践小册（47 篇）</Link></li>
            </ul>
          </div>
          <div>
            <h3>学习与实践</h3>
            <ul>
              <li><Link to="/">AI 实战系列小册（7 套）</Link></li>
              <li><Link to="/workshop/">Workshop 实践工坊</Link></li>
              <li><Link to="/resources/?category=modeling">资源导航 · Codex 案例</Link></li>
              <li><Link to="/resources/?category=skills">资源导航 · 精选技能</Link></li>
              <li><Link to="/community/">社区技术交流</Link></li>
            </ul>
          </div>
          <div>
            <h3>会员与账号</h3>
            <ul>
              <li><Link to="/membership/">永久会员服务</Link></li>
              <li><Link to="/account/">会员中心与学习记录</Link></li>
              <li><Link to="/qrcode">微信交流群与售后客服</Link></li>
              <li>
                <a href="https://hackstart.org/register" target="_blank" rel="noreferrer">
                  注册统一账号 <ExternalLink className={styles.extIcon} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className={styles.bottom}>
        <span>© {new Date().getFullYear()} HackStart · Learn by Doing</span>
        <span>课程与社区内容持续更新</span>
      </div>
    </footer>
  );
}
