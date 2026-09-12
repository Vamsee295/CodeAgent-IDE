'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Plus, Trash2, X, Power } from 'lucide-react';
import { useTerminalStore } from '../../stores/terminalStore';
import { useIDEStore } from '../../stores/ideStore';
import { API_BASE_URL } from '../../core/config';

// xterm.js must be dynamically imported (browser only, no SSR)
const XTermView = dynamic(() => import('./XTermView'), { ssr: false });

export default function TerminalPanel() {
  const { tabs, activeTabId, createTab, closeTab, setActiveTab, markDead } = useTerminalStore();
  const initialized = useRef(false);
  const workspaceRoot = useIDEStore((s) => s.workspaceRoot);

  const handleNewTerminal = useCallback(async (shell?: string) => {
    // Use workspace root as cwd if available, otherwise let backend decide
    const cwd = workspaceRoot || undefined;
    try {
      const res = await fetch(`${API_BASE_URL}/api/terminal/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cwd, shell }),
      });
      const { session_id } = await res.json();
      const tabTitle = shell
        ? (shell.toLowerCase().includes('pwsh') || shell.toLowerCase().includes('powershell')
            ? `PowerShell`
            : `CMD`)
        : `Terminal`;
      useTerminalStore.setState((s) => {
        const count = s.tabs.filter(t => t.title.startsWith(tabTitle)).length;
        const newTab = {
          id: session_id,
          title: count > 0 ? `${tabTitle} ${count + 1}` : tabTitle,
          cwd: cwd || 'C:\\',
          alive: true,
        };
        return { tabs: [...s.tabs, newTab], activeTabId: session_id };
      });
    } catch {
      createTab();
    }
  }, [createTab, workspaceRoot]);

  const handleCloseTab = useCallback(async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    // Ask backend to kill this session
    try {
      await fetch(`${API_BASE_URL}/api/terminal/session/${id}`, { method: 'DELETE' });
    } catch {
      // ignore
    }
    closeTab(id);
  }, [closeTab]);

  // Auto-create first terminal when panel first mounts
  useEffect(() => {
    if (!initialized.current && tabs.length === 0) {
      initialized.current = true;
      handleNewTerminal();
    }
  }, [handleNewTerminal, tabs.length]);

  // Listen for IDE global terminal events
  useEffect(() => {
    const onNew = () => {
      handleNewTerminal();
    };

    const onKill = () => {
      const currentActive = useTerminalStore.getState().activeTabId;
      if (currentActive) {
        handleCloseTab(currentActive);
      }
    };

    const onKillAll = () => {
      const currentTabs = useTerminalStore.getState().tabs;
      for (const t of currentTabs) {
        handleCloseTab(t.id);
      }
    };

    window.addEventListener('ide:newTerminal', onNew);
    window.addEventListener('ide:killTerminal', onKill);
    window.addEventListener('ide:killAllTerminals', onKillAll);

    return () => {
      window.removeEventListener('ide:newTerminal', onNew);
      window.removeEventListener('ide:killTerminal', onKill);
      window.removeEventListener('ide:killAllTerminals', onKillAll);
    };
  }, [handleNewTerminal, handleCloseTab]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0f0f0f' }}>
      {/* Terminal tab bar */}
      <div className="terminal-tab-bar">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`terminal-tab ${activeTabId === tab.id ? 'active' : ''} ${!tab.alive ? 'dead' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {!tab.alive && <Power size={10} style={{ color: 'var(--error)', flexShrink: 0 }} />}
            <span className="terminal-tab-title">{tab.title}</span>
            <button
              className="terminal-tab-close"
              onClick={(e) => handleCloseTab(tab.id, e)}
              title="Kill Terminal"
            >
              <X size={11} />
            </button>
          </div>
        ))}

        <button
          className="terminal-tab-new"
          onClick={handleNewTerminal}
          title="New Terminal"
        >
          <Plus size={13} />
        </button>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Kill active terminal button */}
        {activeTabId && (
          <button
            className="terminal-action-btn"
            onClick={() => {
              if (activeTabId) handleCloseTab(activeTabId);
            }}
            title="Kill Terminal"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

      {/* Terminal content area */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {tabs.length === 0 && (
          <div className="terminal-empty">
            <span>No terminal sessions.</span>
            <button className="terminal-new-btn" onClick={handleNewTerminal}>
              <Plus size={14} /> New Terminal
            </button>
          </div>
        )}

        {tabs.map((tab) => (
          <div
            key={tab.id}
            style={{
              position: 'absolute',
              inset: 0,
              visibility: activeTabId === tab.id ? 'visible' : 'hidden',
              display: 'flex',
            }}
          >
            <XTermView
              sessionId={tab.id}
              cwd={tab.cwd}
              isActive={activeTabId === tab.id}
              onDead={() => markDead(tab.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
