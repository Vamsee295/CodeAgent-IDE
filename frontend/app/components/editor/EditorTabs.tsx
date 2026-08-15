'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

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
          {tab.isUnsaved && <span className="unsaved-dot" />}
          <span>{tab.name}</span>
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
        </div>
      ))}
    </div>
  );
}
