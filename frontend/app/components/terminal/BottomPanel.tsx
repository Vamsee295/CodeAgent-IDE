'use client';

import React, { useState } from 'react';
import { Terminal as TerminalIcon, Plus, X, Maximize2, Minimize2, Trash2 } from 'lucide-react';
import { useIDEStore, BottomPanel } from '../../stores/ideStore';

const bottomTabs: { id: BottomPanel; label: string }[] = [
  { id: 'terminal', label: 'Terminal' },
  { id: 'problems', label: 'Problems' },
  { id: 'output', label: 'Output' },
  { id: 'debug', label: 'Debug Console' },
];

export default function BottomPanelComponent() {
  const bottomPanelVisible = useIDEStore((s) => s.bottomPanelVisible);
  const activeBottomPanel = useIDEStore((s) => s.activeBottomPanel);
  const setActiveBottomPanel = useIDEStore((s) => s.setActiveBottomPanel);
  const bottomPanelHeight = useIDEStore((s) => s.bottomPanelHeight);
  const toggleBottomPanel = useIDEStore((s) => s.toggleBottomPanel);
  const [isMaximized, setIsMaximized] = useState(false);

  if (!bottomPanelVisible) return null;

  const height = isMaximized ? '60vh' : bottomPanelHeight;

  return (
    <div className="ide-bottom-panel" style={{ height, minHeight: 120 }}>
      <div className="bottom-panel-tabs">
        <div style={{ display: 'flex', gap: 2, flex: 1 }}>
          {bottomTabs.map((tab) => (
            <button
              key={tab.id}
              className={`bottom-tab ${activeBottomPanel === tab.id ? 'active' : ''}`}
              onClick={() => setActiveBottomPanel(tab.id)}
            >
              {tab.label}
              {tab.id === 'problems' && (
                <span className="badge" style={{ marginLeft: 6 }}>0</span>
              )}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 2 }}>
          {activeBottomPanel === 'terminal' && (
            <>
              <button className="icon-btn" title="New Terminal" aria-label="New Terminal">
                <Plus size={14} />
              </button>
              <button className="icon-btn" title="Clear" aria-label="Clear Terminal">
                <Trash2 size={14} />
              </button>
            </>
          )}
          <button
            className="icon-btn"
            onClick={() => setIsMaximized(!isMaximized)}
            title={isMaximized ? 'Restore' : 'Maximize'}
            aria-label={isMaximized ? 'Restore panel' : 'Maximize panel'}
          >
            {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button className="icon-btn" onClick={toggleBottomPanel} title="Close Panel" aria-label="Close Panel">
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="bottom-panel-content">
        {activeBottomPanel === 'terminal' && (
          <div>
            <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>
              CodeAgent IDE Terminal
            </div>
            <div>
              <span style={{ color: 'var(--success)' }}>❯</span>{' '}
              <span style={{ color: 'var(--text-disabled)' }}>
                Type a command or connect a project to begin...
              </span>
            </div>
          </div>
        )}
        {activeBottomPanel === 'problems' && (
          <div className="empty-state" style={{ padding: 24 }}>
            <p>No problems detected</p>
          </div>
        )}
        {activeBottomPanel === 'output' && (
          <div className="empty-state" style={{ padding: 24 }}>
            <p>No output</p>
          </div>
        )}
        {activeBottomPanel === 'debug' && (
          <div className="empty-state" style={{ padding: 24 }}>
            <p>Debug console</p>
          </div>
        )}
      </div>
    </div>
  );
}
