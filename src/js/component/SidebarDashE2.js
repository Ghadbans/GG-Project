import React from 'react';
import SidebarDash from './SidebarDash';

/**
 * Rule 221: Unified Sidebar Menu — all 7 collapsible module groups now live in
 * SidebarDash.js so every page renders the exact same organized sidebar without
 * the legacy Main / More split.
 */
function SidebarDashE2(props) {
  return <SidebarDash {...props} />;
}

export default SidebarDashE2;
