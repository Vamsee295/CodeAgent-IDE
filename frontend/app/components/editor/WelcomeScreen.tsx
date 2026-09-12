'use client';

import React, { useEffect, useState } from 'react';
import { FolderOpen, Plus, GitBranch, Terminal, Settings, Search, Folder, Clock, ArrowRight } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';
import OpenFolderDialog from '../workspace/OpenFolderDialog';

function formatRelativeTime(ts: number): string {
  const diff = Date.now() / 1000 - ts;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(ts * 1000).toLocaleDateString();
}

export default function WelcomeScreen() {
  const toggleCommandPalette = useIDEStore((s) => s.toggleCommandPalette);
  const toggleSettings = useIDEStore((s) => s.toggleSettings);
  const toggleBottomPanel = useIDEStore((s) => s.toggleBottomPanel);
  const setActiveBottomPanel = useIDEStore((s) => s.setActiveBottomPanel);
  const openWorkspace = useIDEStore((s) => s.openWorkspace);
  const recentProjects = useIDEStore((s) => s.recentProjects);
  const fetchRecentProjects = useIDEStore((s) => s.fetchRecentProjects);

  const [showOpenFolder, setShowOpenFolder] = useState(false);

  useEffect(() => {
    fetchRecentProjects();
  }, [fetchRecentProjects]);

  const handleAction = (label: string) => {
    if (label === 'Open Folder...') { setShowOpenFolder(true); return; }
    if (label === 'Command Palette') { toggleCommandPalette(); return; }
    if (label === 'Settings') { toggleSettings(); return; }
    if (label === 'Open Terminal') {
      setActiveBottomPanel('terminal');
      toggleBottomPanel();
      return;
    }
  };

  const quickActions = [
    { label: 'Open Folder...', icon: <FolderOpen size={14} />, keys: ['Ctrl', 'O'] },
    { label: 'New Project', icon: <Plus size={14} />, keys: ['Ctrl', 'N'] },
    { label: 'Clone Repository', icon: <GitBranch size={14} />, keys: [] },
    { label: 'Command Palette', icon: <Search size={14} />, keys: ['Ctrl', 'Shift', 'P'] },
    { label: 'Open Terminal', icon: <Terminal size={14} />, keys: ['Ctrl', '`'] },
    { label: 'Settings', icon: <Settings size={14} />, keys: ['Ctrl', ','] },
  ];

  return (
    <>
      <div className="welcome-screen">
        <div className="welcome-inner">
          {/* Wordmark */}
          <div className="welcome-wordmark">
            <h1>CodeAgent</h1>
            <span className="version-badge">v0.1.0</span>
          </div>

          {/* Two-column layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
            {/* Left: Quick Actions */}
            <div>
              <div className="welcome-section-label">Start</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 8 }}>
                {quickActions.map((action) => (
                  <button
                    key={action.label}
                    className="welcome-action-row"
                    onClick={() => handleAction(action.label)}
                  >
                    <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                      {action.icon}
                    </span>
                    <span>{action.label}</span>
                    {action.keys.length > 0 && (
                      <div className="welcome-action-shortcut">
                        {action.keys.map((k) => (
                          <kbd key={k} className="kbd-badge">{k}</kbd>
                        ))}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Recent Projects — REAL data from backend */}
            <div>
              <div className="welcome-section-label">Recent</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 1, marginTop: 8 }}>
                {recentProjects.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--text-disabled)', paddingTop: 4 }}>
                    No recent projects. Open a folder to get started.
                  </div>
                ) : (
                  recentProjects.slice(0, 6).map((p) => (
                    <button
                      key={p.path}
                      className="welcome-recent-row"
                      onClick={() => openWorkspace(p.path)}
                      title={p.path}
                      style={{ 
                        background: 'none', border: 'none', textAlign: 'left', 
                        cursor: 'pointer', width: '100%', display: 'block', padding: '3px 0'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Folder size={13} style={{ color: '#e8a87c', flexShrink: 0 }} />
                        <span className="welcome-recent-name" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.name}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: 'var(--text-disabled)', fontSize: 10, flexShrink: 0 }}>
                          <Clock size={9} />
                          {formatRelativeTime(p.lastOpened)}
                        </span>
                      </div>
                      <span className="welcome-recent-path" style={{ display: 'block', paddingLeft: 19, fontFamily: 'var(--font-mono)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.path}
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="welcome-divider" style={{ margin: '16px 0 14px' }} />

              <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.7 }}>
                <div>Connect an AI provider in Settings to enable</div>
                <div>in-editor intelligence, code generation,</div>
                <div>and autonomous agent tasks.</div>
              </div>
            </div>
          </div>

          {/* Keyboard shortcuts reference */}
          <div>
            <div className="welcome-divider" style={{ marginBottom: 14 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px 0' }}>
              {[
                ['Quick Open', ['Ctrl', 'P']],
                ['Toggle Sidebar', ['Ctrl', 'B']],
                ['Toggle AI', ['Ctrl', 'Shift', 'L']],
                ['Save File', ['Ctrl', 'S']],
                ['Close Tab', ['Ctrl', 'W']],
                ['Toggle Terminal', ['Ctrl', '`']],
              ].map(([label, keys]) => (
                <div key={label as string} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 20, gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label as string}</span>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {(keys as string[]).map((k) => (
                      <kbd key={k} className="kbd-badge">{k}</kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Open Folder Dialog */}
      {showOpenFolder && <OpenFolderDialog onClose={() => setShowOpenFolder(false)} />}
    </>
  );
}
