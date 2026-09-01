'use client';

import React from 'react';
import {
  Files,
  Search,
  GitBranch,
  Play,
  Blocks,
  Settings,
} from 'lucide-react';
import { useIDEStore, SidebarPanel } from '../../stores/ideStore';

const activityItems: { id: SidebarPanel; icon: React.ReactNode; tooltip: string }[] = [
  { id: 'explorer',   icon: <Files size={18} strokeWidth={1.6} />,     tooltip: 'Explorer (Ctrl+Shift+E)' },
  { id: 'search',     icon: <Search size={18} strokeWidth={1.6} />,    tooltip: 'Search (Ctrl+Shift+F)' },
  { id: 'git',        icon: <GitBranch size={18} strokeWidth={1.6} />, tooltip: 'Source Control (Ctrl+Shift+G)' },
  { id: 'debug',      icon: <Play size={18} strokeWidth={1.6} />,      tooltip: 'Run & Debug (Ctrl+Shift+D)' },
  { id: 'extensions', icon: <Blocks size={18} strokeWidth={1.6} />,    tooltip: 'Extensions (Ctrl+Shift+X)' },
];

export default function ActivityBar() {
  const activeSidebarPanel = useIDEStore((s) => s.activeSidebarPanel);
  const sidebarVisible     = useIDEStore((s) => s.sidebarVisible);
  const setSidebarPanel    = useIDEStore((s) => s.setSidebarPanel);
  const toggleSettings     = useIDEStore((s) => s.toggleSettings);

  return (
    <div className="ide-activity-bar">
      {/* Primary nav items */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {activityItems.map((item) => (
          <button
            key={item.id}
            className={`activity-btn ${activeSidebarPanel === item.id && sidebarVisible ? 'active' : ''}`}
            onClick={() => setSidebarPanel(item.id)}
            title={item.tooltip}
            aria-label={item.tooltip}
          >
            {item.icon}
          </button>
        ))}
      </div>

      {/* Bottom — settings */}
      <button
        className="activity-btn"
        onClick={toggleSettings}
        title="Settings (Ctrl+,)"
        aria-label="Settings"
        style={{ marginBottom: 4 }}
      >
        <Settings size={18} strokeWidth={1.6} />
      </button>
    </div>
  );
}
