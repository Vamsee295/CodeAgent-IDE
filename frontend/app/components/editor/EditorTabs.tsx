'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

function getFileIconColor(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const colors: Record<string, string> = {
    ts: '#3178c6', tsx: '#3178c6', js: '#f7df1e', jsx: '#f7df1e',
    py: '#3776ab', json: '#cbcb41', css: '#563d7c', scss: '#c6538c',
    html: '#e34c26', md: '#519aba', yml: '#cb171e', yaml: '#cb171e',
    rs: '#dea584', go: '#00add8',
  };
  return colors[ext] || 'var(--text-muted)';
}

export default function EditorTabs() {
  const openTabs = useIDEStore((s) => s.openTabs);
  const activeTabId = useIDEStore((s) => s.activeTabId);
  const setActiveTab = useIDEStore((s) => s.setActiveTab);
  const closeTab = useIDEStore((s) => s.closeTab);

  if (openTabs.length === 0) return null;

  return (
    <div className="editor-tabs">
      {openTabs.map((tab) => (
        <div
          key={tab.id}
          className={`editor-tab ${activeTabId === tab.id ? 'active' : ''}`}
          onClick={() => setActiveTab(tab.id)}
        >
          <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" style={{ color: getFileIconColor(tab.name) }}>
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
          <span style={{ color: tab.isUnsaved ? 'var(--text-primary)' : 'inherit', fontStyle: tab.isUnsaved ? 'italic' : 'normal' }}>
            {tab.name}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 16, height: 16 }}>
            {tab.isUnsaved ? (
              <span className="unsaved-dot" />
            ) : (
              <button
                className="close-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.id);
                }}
                aria-label={`Close ${tab.name}`}
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
