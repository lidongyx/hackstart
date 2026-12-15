import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {PanelLeftOpen} from 'lucide-react';

import {openChapterDrawer} from '@site/src/components/AppShell';
import {
  WorkspaceAccountMenu,
  WorkspaceBrand,
  WorkspacePrimaryNav,
  WorkspaceSearchButton,
  WorkspaceThemeToggle,
} from '@site/src/components/WorkspaceNavigation';
import shellStyles from '@site/src/components/AppShell/styles.module.css';

export default function Navbar(): ReactNode {
  return (
    <>
      <header className={clsx('navbar', 'hs-workspace-topbar', shellStyles.topbar)} aria-label="主导航">
        <WorkspaceBrand />
        <WorkspacePrimaryNav />
        <div className={shellStyles.topbarAccount}>
          <WorkspaceSearchButton />
          <WorkspaceThemeToggle />
          <WorkspaceAccountMenu />
        </div>
      </header>

      <header className={shellStyles.mobileTopbar} aria-label="移动端顶部导航">
        <div className={shellStyles.mobileTopbarLeft}>
          <button
            type="button"
            className={shellStyles.mobileDrawerTrigger}
            aria-controls="hs-chapter-drawer"
            onClick={openChapterDrawer}>
            <PanelLeftOpen aria-hidden="true" />
            <span>章节目录</span>
          </button>
          <Link to="/" className={shellStyles.mobileLogoLink} aria-label="HackStart 首页">
            <img src="/img/hackstart.jpeg" alt="" />
            <span>HackStart</span>
          </Link>
        </div>
        <div className={shellStyles.mobileTopbarRight}>
          <WorkspaceSearchButton compact />
          <WorkspaceThemeToggle compact />
        </div>
      </header>
    </>
  );
}
