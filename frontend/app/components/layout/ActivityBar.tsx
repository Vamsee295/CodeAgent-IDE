'use client';

import React from 'react';
import {
  Files,
  Search,
  GitBranch,
  Blocks,
  Sparkles,
  Settings,
} from 'lucide-react';
import { useIDEStore, SidebarPanel } from '../../stores/ideStore';

const activityItems: { id: SidebarPanel; icon: React.ReactNode; label: string }[] = [
  { id: 'explorer', icon: <Files size={20} />, label: 'Explorer' },
  { id: 'search', icon: <Search size={20} />, label: 'Search' },
  { id: 'git', icon: <GitBranch size={20} />, label: 'Source Control' },
  { id: 'extensions', icon: <Blocks size={20} />, label: 'Extensions' },
  { id: 'ai', icon: <Sparkles size={20} />, label: 'AI' },
];

export default function ActivityBar() {
  const activeSidebarPanel = useIDEStore((s) => s.activeSidebarPanel);
  const sidebarVisible = useIDEStore((s) => s.sidebarVisible);
  const setSidebarPanel = useIDEStore((s) => s.setSidebarPanel);
  const toggleSettings = useIDEStore((s) => s.toggleSettings);

  return (
    <div className="ide-activity-bar">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        {activityItems.map((item) => (
          <button
            key={item.id}
            className={`activity-btn ${activeSidebarPanel === item.id && sidebarVisible ? 'active' : ''}`}
            onClick={() => setSidebarPanel(item.id)}
            title={item.label}
            aria-label={item.label}
          >
            {item.icon}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingBottom: 8 }}>
        <button
          className="activity-btn"
          onClick={toggleSettings}
          title="Settings"
          aria-label="Settings"
        >
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
}
