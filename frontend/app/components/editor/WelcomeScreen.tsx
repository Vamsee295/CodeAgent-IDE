'use client';

import React from 'react';
import { FolderOpen, Plus, GitBranch, Terminal, Settings, Search } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

const recentProjects = [
  { name: 'CodeAgent IDE', path: '~/Projects/codeagent-ide', modified: 'Today' },
  { name: 'AI Dashboard', path: '~/Projects/ai-dashboard', modified: 'Yesterday' },
  { name: 'Portfolio Site', path: '~/Projects/portfolio', modified: '3 days ago' },
];

const quickActions = [
  { label: 'Open Folder...', icon: <FolderOpen size={14} />, keys: ['Ctrl', 'O'] },
  { label: 'New Project', icon: <Plus size={14} />, keys: ['Ctrl', 'N'] },
  { label: 'Clone Repository', icon: <GitBranch size={14} />, keys: [] },
  { label: 'Command Palette', icon: <Search size={14} />, keys: ['Ctrl', 'Shift', 'P'] },
  { label: 'Open Terminal', icon: <Terminal size={14} />, keys: ['Ctrl', '`'] },
  { label: 'Settings', icon: <Settings size={14} />, keys: ['Ctrl', ','] },
];

export default function WelcomeScreen() {
  const toggleCommandPalette = useIDEStore((s) => s.toggleCommandPalette);
  const toggleSettings = useIDEStore((s) => s.toggleSettings);

  const handleAction = (label: string) => {
    if (label === 'Command Palette') toggleCommandPalette();
    if (label === 'Settings') toggleSettings();
  };

  return (
    <div className="welcome-screen">
      <div className="welcome-inner">
        {/* Wordmark — small and utilitarian */}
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

          {/* Right: Recent */}
          <div>
            <div className="welcome-section-label">Recent</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1, marginTop: 8 }}>
              {recentProjects.map((p) => (
                <div key={p.name} className="welcome-recent-row">
                  <span className="welcome-recent-name">{p.name}</span>
                  <span className="welcome-recent-path">{p.path}</span>
                </div>
              ))}
            </div>

            <div className="welcome-divider" style={{ margin: '16px 0 14px' }} />

            <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div>Connect an AI provider in Settings to enable</div>
              <div>in-editor intelligence, code generation,</div>
              <div>and autonomous agent tasks.</div>
            </div>
          </div>
        </div>

        {/* Keyboard shortcut reference — very compact */}
        <div>
          <div className="welcome-divider" style={{ marginBottom: 14 }} />
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '6px 0',
          }}>
            {[
              ['Quick Open', ['Ctrl', 'P']],
              ['Toggle Sidebar', ['Ctrl', 'B']],
              ['Toggle AI', ['Ctrl', 'Shift', 'L']],
              ['Save File', ['Ctrl', 'S']],
              ['Close Tab', ['Ctrl', 'W']],
              ['Toggle Terminal', ['Ctrl', '`']],
            ].map(([label, keys]) => (
              <div key={label as string} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingRight: 20,
                gap: 8,
              }}>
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
  );
}
