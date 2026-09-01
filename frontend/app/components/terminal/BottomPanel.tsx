'use client';

import React, { useRef, useState } from 'react';
import { Plus, X, Maximize2, Minimize2, Trash2 } from 'lucide-react';
import { useIDEStore, BottomPanel } from '../../stores/ideStore';
import TerminalPanel from './TerminalPanel';

const bottomTabs: { id: BottomPanel; label: string; badge?: number }[] = [
  { id: 'terminal', label: 'Terminal' },
  { id: 'problems', label: 'Problems', badge: 0 },
  { id: 'output',   label: 'Output' },
  { id: 'debug',    label: 'Debug Console' },
];

export default function BottomPanelComponent() {
  const bottomPanelVisible    = useIDEStore((s) => s.bottomPanelVisible);
  const activeBottomPanel     = useIDEStore((s) => s.activeBottomPanel);
  const setActiveBottomPanel  = useIDEStore((s) => s.setActiveBottomPanel);
  const bottomPanelHeight     = useIDEStore((s) => s.bottomPanelHeight);
  const setBottomPanelHeight  = useIDEStore((s) => s.setBottomPanelHeight);
  const toggleBottomPanel     = useIDEStore((s) => s.toggleBottomPanel);
  const [isMaximized, setIsMaximized] = useState(false);
  const isResizingRef = useRef(false);

  if (!bottomPanelVisible) return null;

  const height = isMaximized ? '55vh' : bottomPanelHeight;

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';

    const startY = e.clientY;
    const startH = typeof height === 'number' ? height : 200;

    const onMove = (me: MouseEvent) => {
      const delta = startY - me.clientY;
      const newH = Math.max(100, Math.min(startH + delta, window.innerHeight * 0.7));
      setBottomPanelHeight(newH);
    };

    const onUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div className="ide-bottom-panel" style={{ height }}>
      {/* Resize handle at top */}
      <div
        onMouseDown={startResize}
        style={{
          height: 3,
          cursor: 'ns-resize',
          flexShrink: 0,
          transition: 'background var(--transition-fast)',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--accent)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
      />

      <div className="bottom-panel-tabs">
        {/* Tab list */}
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: 0 }}>
          {bottomTabs.map((tab) => (
            <button
              key={tab.id}
              className={`bottom-tab ${activeBottomPanel === tab.id ? 'active' : ''}`}
              onClick={() => setActiveBottomPanel(tab.id)}
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span style={{
                  marginLeft: 5,
                  fontSize: 10,
                  color: 'var(--text-disabled)',
                  fontFamily: 'var(--font-mono)',
                }}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Terminal actions */}
        <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {activeBottomPanel === 'terminal' && (
            <>
              <button className="icon-btn" title="New Terminal" style={{ width: 24, height: 24 }}>
                <Plus size={13} />
              </button>
              <button className="icon-btn" title="Clear" style={{ width: 24, height: 24 }}>
                <Trash2 size={13} />
              </button>
            </>
          )}
          <button
            className="icon-btn"
            onClick={() => setIsMaximized(!isMaximized)}
            title={isMaximized ? 'Restore' : 'Maximize'}
            style={{ width: 24, height: 24 }}
          >
            {isMaximized ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <button
            className="icon-btn"
            onClick={toggleBottomPanel}
            title="Close Panel"
            style={{ width: 24, height: 24 }}
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Panel content */}
      <div className="bottom-panel-content">
        {activeBottomPanel === 'terminal' && (
          <TerminalPanel />
        )}
        {activeBottomPanel === 'problems' && (
          <div className="empty-state" style={{ padding: '16px 0' }}>
            <p>No problems detected</p>
          </div>
        )}
        {activeBottomPanel === 'output' && (
          <div className="empty-state" style={{ padding: '16px 0' }}>
            <p>No output</p>
          </div>
        )}
        {activeBottomPanel === 'debug' && (
          <div className="empty-state" style={{ padding: '16px 0' }}>
            <p>Debug session not started</p>
          </div>
        )}
      </div>
    </div>
  );
}
