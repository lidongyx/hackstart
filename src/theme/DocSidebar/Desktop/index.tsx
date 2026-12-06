import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {useThemeConfig} from '@docusaurus/theme-common';
import {ArrowLeft, MessageCircle} from 'lucide-react';
import CollapseButton from '@theme/DocSidebar/Desktop/CollapseButton';
import Content from '@theme/DocSidebar/Desktop/Content';
import type {Props} from '@theme/DocSidebar/Desktop';
import {WorkshopSidebar} from '@site/src/components/workshops/WorkshopShell';

export default function DocSidebarDesktop({path, sidebar, onCollapse, isHidden}: Props): ReactNode {
  const {docs: {sidebar: {hideable}}} = useThemeConfig();
  if (path.startsWith('/docs/workshops/')) return <WorkshopSidebar embedded />;

  return (
    <div className={clsx('hs-doc-sidebar', isHidden && 'hs-doc-sidebar--hidden')}>
      <Content path={path} sidebar={sidebar} className="hs-doc-sidebar-content" />
      <div className="hs-doc-sidebar-footer">
        <Link to="/">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>全部系列小册</span>
        </Link>
        <Link to="/qrcode">
          <MessageCircle size={15} aria-hidden="true" />
          <span>技术交流群 & 协助</span>
        </Link>
      </div>
      {hideable && <CollapseButton onClick={onCollapse} />}
    </div>
  );
}
