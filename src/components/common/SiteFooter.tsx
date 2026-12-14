import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {ExternalLink, MessageCircle} from 'lucide-react';

import {TOTAL_BOOK_COUNT} from '@site/src/lib/bookCatalog';
import {TOTAL_WORKSHOP_COUNT} from '@site/src/lib/workshops';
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
          <p>把 AI 办公、最新 Bot 工作流与电商/视频/教育/管理放进真实日常：{TOTAL_BOOK_COUNT} 本实战小册、免费选型与接入指南、{TOTAL_WORKSHOP_COUNT} 个 Workshop 工坊与社区交流。</p>
          <Link className={styles.groupBadge} to="/qrcode">
            <MessageCircle aria-hidden="true" />
            <span>加入技术交流群 & 售后答疑</span>
          </Link>
        </div>

        <div className={styles.linkCols}>
          <div>
            <h3>快速上手</h3>
            <ul>
              <li><Link to="/docs/bot-map/intro/">2026 AI Bot 选型地图（免费）</Link></li>
              <li><Link to="/docs/integration/intro/">API 接入教程（免费一页）</Link></li>
              <li><Link to="/docs/ai-bot-agents/intro/">最新 AI Bot 与 7×24 数字员工</Link></li>
              <li><Link to="/docs/ai-ecommerce-matrix/intro/">AI 电商多店指纹浏览器自动化</Link></li>
            </ul>
          </div>
          <div>
            <h3>学习与实践</h3>
            <ul>
              <li><Link to="/book/">AI 实战系列小册（{TOTAL_BOOK_COUNT} 套）</Link></li>
              <li><Link to="/workshop/">Workshop 实践工坊（{TOTAL_WORKSHOP_COUNT} 个）</Link></li>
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
