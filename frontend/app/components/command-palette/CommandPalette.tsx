'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  File,
  Search,
  GitBranch,
  Terminal,
  Settings,
  Sparkles,
  MessageSquare,
  Wand2,
  Pencil,
  Bug,
  Code2,
  FileText,
  Palette,
  Keyboard,
  Save,
} from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

interface Command {
  id: string;
  label: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

export default function CommandPalette() {
  const commandPaletteOpen = useIDEStore((s) => s.commandPaletteOpen);
  const toggleCommandPalette = useIDEStore((s) => s.toggleCommandPalette);
  const toggleSettings = useIDEStore((s) => s.toggleSettings);
  const toggleAIPanel = useIDEStore((s) => s.toggleAIPanel);
  const toggleSidebar = useIDEStore((s) => s.toggleSidebar);
  const toggleBottomPanel = useIDEStore((s) => s.toggleBottomPanel);
  const setAIMode = useIDEStore((s) => s.setAIMode);
  const clearAIMessages = useIDEStore((s) => s.clearAIMessages);
  const setActiveSettingsTab = useIDEStore((s) => s.setActiveSettingsTab);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Command[] = [
    {
      id: 'ai-chat',
      label: 'AI: New Chat',
      icon: <MessageSquare size={15} />,
      shortcut: 'Ctrl+Shift+L',
      action: () => { clearAIMessages(); toggleCommandPalette(); },
    },
    {
      id: 'ai-agent',
      label: 'AI: New Agent',
      icon: <Wand2 size={15} />,
      action: () => { setAIMode('agent'); clearAIMessages(); toggleCommandPalette(); },
    },
    {
      id: 'ai-explain',
      label: 'AI: Explain Selection',
      icon: <Sparkles size={15} />,
      action: () => { toggleCommandPalette(); },
    },
    {
      id: 'ai-edit',
      label: 'AI: Edit Selection',
      icon: <Pencil size={15} />,
      shortcut: 'Ctrl+I',
      action: () => { setAIMode('edit'); toggleCommandPalette(); },
    },
    {
      id: 'ai-fix',
      label: 'AI: Fix Error',
      icon: <Bug size={15} />,
      action: () => { toggleCommandPalette(); },
    },
    {
      id: 'ai-generate',
      label: 'AI: Generate Code',
      icon: <Code2 size={15} />,
      action: () => { toggleCommandPalette(); },
    },
    {
      id: 'ai-model',
      label: 'AI: Select Model',
      icon: <Sparkles size={15} />,
      action: () => {
        setActiveSettingsTab('ai-providers');
        toggleSettings();
        toggleCommandPalette();
      },
    },
    {
      id: 'view-explorer',
      label: 'View: Toggle Explorer',
      icon: <File size={15} />,
      shortcut: 'Ctrl+Shift+E',
      action: () => { toggleSidebar(); toggleCommandPalette(); },
    },
    {
      id: 'view-ai',
      label: 'View: Toggle AI Panel',
      icon: <Sparkles size={15} />,
      shortcut: 'Ctrl+Shift+L',
      action: () => { toggleAIPanel(); toggleCommandPalette(); },
    },
    {
      id: 'view-terminal',
      label: 'View: Toggle Terminal',
      icon: <Terminal size={15} />,
      shortcut: 'Ctrl+`',
      action: () => { toggleBottomPanel(); toggleCommandPalette(); },
    },
    {
      id: 'file-save',
      label: 'File: Save',
      icon: <Save size={15} />,
      shortcut: 'Ctrl+S',
      action: () => { toggleCommandPalette(); },
    },
    {
      id: 'settings',
      label: 'Preferences: Open Settings',
      icon: <Settings size={15} />,
      shortcut: 'Ctrl+,',
      action: () => { toggleSettings(); toggleCommandPalette(); },
    },
    {
      id: 'keyboard',
      label: 'Preferences: Keyboard Shortcuts',
      icon: <Keyboard size={15} />,
      shortcut: 'Ctrl+K Ctrl+S',
      action: () => { toggleCommandPalette(); },
    },
    {
      id: 'theme',
      label: 'Preferences: Color Theme',
      icon: <Palette size={15} />,
      action: () => { toggleCommandPalette(); },
    },
  ];

  const filtered = query
    ? commands.filter((c) =>
        c.label.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (commandPaletteOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
    }
  }, [commandPaletteOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        toggleCommandPalette();
      }
    },
    [filtered, selectedIndex, toggleCommandPalette]
  );

  // Global keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleCommandPalette]);

  if (!commandPaletteOpen) return null;

  return (
    <div className="command-palette-overlay" onClick={toggleCommandPalette}>
      <div className="command-palette" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a command..."
        />
        <div className="command-list">
          {filtered.map((cmd, index) => (
            <div
              key={cmd.id}
              className={`command-item ${index === selectedIndex ? 'selected' : ''}`}
              onClick={cmd.action}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <span style={{ color: 'var(--text-muted)' }}>{cmd.icon}</span>
              <span>{cmd.label}</span>
              {cmd.shortcut && <span className="shortcut">{cmd.shortcut}</span>}
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-disabled)', fontSize: 13 }}>
              No commands found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
