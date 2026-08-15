'use client';

import React from 'react';
import {
  FolderOpen,
  Plus,
  GitBranch,
  Clock,
  Terminal,
  Sparkles,
  Code2,
} from 'lucide-react';

export default function WelcomeScreen() {
  return (
    <div className="welcome-screen">
      <div className="welcome-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Code2 size={22} color="white" />
          </div>
          <h1>CodeAgent IDE</h1>
        </div>
        <p className="tagline">
          Your code. Your models. Your API keys. Your IDE.
        </p>
      </div>

      <div className="welcome-actions">
        <button className="welcome-btn">
          <FolderOpen size={18} className="btn-icon" />
          <span>Open Project</span>
        </button>
        <button className="welcome-btn">
          <Plus size={18} className="btn-icon" />
          <span>New Project</span>
        </button>
        <button className="welcome-btn">
          <GitBranch size={18} className="btn-icon" />
          <span>Clone Repo</span>
        </button>
        <button className="welcome-btn">
          <Terminal size={18} className="btn-icon" />
          <span>Open Terminal</span>
        </button>
      </div>

      <div className="welcome-recent">
        <h3>Recent Projects</h3>
        <div className="recent-item">
          <FolderOpen size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <div>
            <div className="name">CodeAgent IDE</div>
            <div className="path">~/Projects/codeagent-ide</div>
          </div>
        </div>
        <div className="recent-item">
          <FolderOpen size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <div>
            <div className="name">AI Dashboard</div>
            <div className="path">~/Projects/ai-dashboard</div>
          </div>
        </div>
        <div className="recent-item">
          <FolderOpen size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <div>
            <div className="name">Portfolio Site</div>
            <div className="path">~/Projects/portfolio</div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 12,
          color: 'var(--text-disabled)',
          marginTop: 8,
        }}
      >
        <Sparkles size={14} />
        <span>Press <kbd style={{
          padding: '2px 6px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-default)',
          borderRadius: 4,
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
        }}>Ctrl+Shift+P</kbd> to open Command Palette</span>
      </div>
    </div>
  );
}
