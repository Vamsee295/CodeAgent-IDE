'use client';

import React from 'react';
import {
  Code2,
  ChevronDown,
} from 'lucide-react';

export default function TitleBar() {
  const menuItems = ['File', 'Edit', 'Selection', 'View', 'Go', 'Run', 'Terminal', 'Help'];

  return (
    <div className="ide-title-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 5,
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Code2 size={12} color="white" />
        </div>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--text-secondary)',
            letterSpacing: '0.3px',
          }}
        >
          CodeAgent
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 2,
        }}
      >
        {menuItems.map((item) => (
          <button
            key={item}
            style={{
              padding: '4px 10px',
              fontSize: 12,
              color: 'var(--text-muted)',
              background: 'transparent',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              fontFamily: 'var(--font-ui)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.background = 'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <div
        style={{
          fontSize: 12,
          color: 'var(--text-disabled)',
        }}
      >
        CodeAgent IDE
      </div>
    </div>
  );
}
