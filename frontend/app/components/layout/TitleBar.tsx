'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Code2, ChevronRight } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';
import { useCommandRegistry, MENU_STRUCTURE } from '../../core/commands';

const menus = ['CodeAgent', 'File', 'Edit', 'Selection', 'View', 'Go', 'Run', 'Terminal', 'AI', 'Help'];

export default function TitleBar() {
  const toggleCommandPalette = useIDEStore((s) => s.toggleCommandPalette);
  const registry = useCommandRegistry();

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const titleBarRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (titleBarRef.current && !titleBarRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (menuName: string) => {
    if (activeMenu === menuName) {
      setActiveMenu(null);
    } else {
      setActiveMenu(menuName);
    }
  };

  const handleMenuHover = (menuName: string) => {
    if (activeMenu !== null && activeMenu !== menuName) {
      setActiveMenu(menuName);
    }
  };

  const handleAction = (action: () => void) => {
    setActiveMenu(null);
    action();
  };

  return (
    <div className="ide-title-bar" ref={titleBarRef}>
      {/* Brand mark — minimal */}
      <div 
        className={`titlebar-menu-item ${activeMenu === 'CodeAgent' ? 'active' : ''}`}
        style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 4, paddingRight: 8 }}
        onClick={() => handleMenuClick('CodeAgent')}
        onMouseEnter={() => handleMenuHover('CodeAgent')}
      >
        <div style={{
          width: 18,
          height: 18,
          borderRadius: 4,
          background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Code2 size={10} color="white" />
        </div>
      </div>

      {/* Native-style menu bar */}
      <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
        {menus.slice(1).map((item) => (
          <div key={item} style={{ position: 'relative' }}>
            <button
              className={`titlebar-menu-item ${activeMenu === item ? 'active' : ''}`}
              onClick={() => handleMenuClick(item)}
              onMouseEnter={() => handleMenuHover(item)}
            >
              {item}
            </button>
          </div>
        ))}

        {/* Dropdown Menu Container */}
        {activeMenu && MENU_STRUCTURE[activeMenu] && (
          <div 
            className="titlebar-dropdown"
            style={{
              left: activeMenu === 'CodeAgent' ? 0 : menus.indexOf(activeMenu) * 45 - 20 // Approx positioning
            }}
          >
            {MENU_STRUCTURE[activeMenu].map((entry, idx) => {
              if (entry.type === 'separator') {
                return <div key={idx} className="titlebar-dropdown-separator" />;
              }

              if (entry.type === 'label') {
                return (
                  <div key={idx} className="titlebar-dropdown-label">
                    {entry.text}
                  </div>
                );
              }

              // Command item
              const cmd = registry.find(c => c.id === entry.commandId);
              if (!cmd) return null;

              return (
                <div 
                  key={idx} 
                  className="titlebar-dropdown-item"
                  onClick={() => handleAction(cmd.action)}
                >
                  <span className="titlebar-dropdown-label-text">{cmd.label}</span>
                  {cmd.keybinding && (
                    <span className="titlebar-dropdown-shortcut">{cmd.keybinding}</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Center — click to open command palette */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={toggleCommandPalette}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '3px 12px',
            background: 'var(--bg-hover)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-muted)',
            fontSize: 11,
            cursor: 'pointer',
            fontFamily: 'var(--font-ui)',
            minWidth: 180,
            justifyContent: 'space-between',
          }}
        >
          <span>Search commands...</span>
          <kbd className="kbd-badge">Ctrl+Shift+P</kbd>
        </button>
      </div>

      {/* Right — project indicator */}
      <div style={{ fontSize: 11, color: 'var(--text-disabled)', paddingLeft: 12 }}>
        CodeAgent IDE
      </div>
    </div>
  );
}
