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
import { useCommandRegistry } from '../../core/commands';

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

  const registry = useCommandRegistry();

  const getIconForCategory = (category: string) => {
    switch (category) {
      case 'CodeAgent': return <Code2 size={15} />;
      case 'File': return <File size={15} />;
      case 'Edit': return <Pencil size={15} />;
      case 'Selection': return <Wand2 size={15} />;
      case 'View': return <FileText size={15} />;
      case 'Go': return <Search size={15} />;
      case 'Run': return <Bug size={15} />;
      case 'Terminal': return <Terminal size={15} />;
      case 'AI': return <Sparkles size={15} />;
      case 'Help': return <MessageSquare size={15} />;
      default: return <Settings size={15} />;
    }
  };

  const commands: Command[] = registry.map(cmd => ({
    id: cmd.id,
    label: `${cmd.category}: ${cmd.label}`,
    icon: getIconForCategory(cmd.category),
    shortcut: cmd.keybinding,
    action: () => {
      cmd.action();
      toggleCommandPalette();
    }
  }));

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
          placeholder="Search commands... (Escape to close)"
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
