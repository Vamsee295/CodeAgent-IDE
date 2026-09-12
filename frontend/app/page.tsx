'use client';

import React, { useRef, useState } from 'react';
import TitleBar from './components/layout/TitleBar';
import ActivityBar from './components/layout/ActivityBar';
import Sidebar from './components/layout/Sidebar';
import EditorTabs from './components/editor/EditorTabs';
import CodeEditor from './components/editor/CodeEditor';
import WelcomeScreen from './components/editor/WelcomeScreen';
import BottomPanelComponent from './components/terminal/BottomPanel';
import AIPanel from './components/ai/AIPanel';
import StatusBar from './components/layout/StatusBar';
import CommandPalette from './components/command-palette/CommandPalette';
import QuickOpen from './components/command-palette/QuickOpen';
import SettingsModal from './components/settings/SettingsModal';
import OpenFolderDialog from './components/workspace/OpenFolderDialog';
import { useIDEStore } from './stores/ideStore';
import EditorBreadcrumb from './components/editor/EditorBreadcrumb';
import { useCommandRegistry } from './core/commands';

export default function IDELayout() {
  const openTabs = useIDEStore((s) => s.openTabs);
  const activeTabId = useIDEStore((s) => s.activeTabId);
  const saveFileContent = useIDEStore((s) => s.saveFileContent);
  const toggleSidebar = useIDEStore((s) => s.toggleSidebar);
  const toggleBottomPanel = useIDEStore((s) => s.toggleBottomPanel);
  const toggleAIPanel = useIDEStore((s) => s.toggleAIPanel);
  const closeTab = useIDEStore((s) => s.closeTab);
  const loadWorkspaceFromBackend = useIDEStore((s) => s.loadWorkspaceFromBackend);

  const [openFolderOpen, setOpenFolderOpen] = useState(false);

  const registry = useCommandRegistry();
  
  const hasOpenFiles = openTabs.length > 0 && activeTabId !== null;

  // Resizer state for Sidebar
  const sidebarWidth = useIDEStore((s) => s.sidebarWidth);
  const setSidebarWidth = useIDEStore((s) => s.setSidebarWidth);
  const sidebarVisible = useIDEStore((s) => s.sidebarVisible);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);

  // Initialize workspace from backend on startup
  React.useEffect(() => {
    loadWorkspaceFromBackend();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Basic keybinding matcher
      const matchKeybinding = (binding: string, e: KeyboardEvent) => {
        const parts = binding.split('+').map(p => p.trim().toLowerCase());
        const needsCtrl = parts.includes('ctrl') || parts.includes('cmd');
        const needsShift = parts.includes('shift');
        const needsAlt = parts.includes('alt');
        const key = parts[parts.length - 1];
        
        if (needsCtrl !== (e.ctrlKey || e.metaKey)) return false;
        if (needsShift !== e.shiftKey) return false;
        if (needsAlt !== e.altKey) return false;
        
        // Special mapping for keys
        const eKey = e.key.toLowerCase();
        if (key === '`' && eKey === '`') return true;
        if (key === ',' && eKey === ',') return true;
        if (key === '/' && eKey === '/') return true;
        if (key === 'left' && eKey === 'arrowleft') return true;
        if (key === 'right' && eKey === 'arrowright') return true;
        if (key === 'up' && eKey === 'arrowup') return true;
        if (key === 'down' && eKey === 'arrowdown') return true;
        if (key === 'f5' && eKey === 'f5') return true;
        if (key === 'f12' && eKey === 'f12') return true;
        
        // Normal character keys
        return key === eKey;
      };

      // Global: open folder dialog
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setOpenFolderOpen(true);
        return;
      }

      for (const cmd of registry) {
        if (cmd.keybinding) {
          // Exclude multi-chord shortcuts like Ctrl+K Ctrl+S for now or implement chord state
          if (cmd.keybinding.includes(' ')) continue;

          // Skip Monaco's native editor shortcuts if target is an input/textarea to let Monaco handle them natively,
          // except for global IDE actions (Save, Panels, Quick Open)
          const target = e.target as HTMLElement;
          const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.classList.contains('monaco-editor');
          const isGlobalCommand = ['file.save', 'file.saveAs', 'file.close', 'view.', 'go.', 'app.', 'ai.openChat', 'terminal.focus'].some(prefix => cmd.id.startsWith(prefix));

          if (isInput && !isGlobalCommand) continue;

          if (matchKeybinding(cmd.keybinding, e)) {
            e.preventDefault();
            cmd.action();
            return; // Stop after first match
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [registry]);

  const startSidebarResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingSidebar(true);
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';

    const startX = e.clientX;
    const startW = sidebarWidth;

    const onMove = (me: MouseEvent) => {
      const delta = me.clientX - startX;
      const newW = Math.max(160, Math.min(startW + delta, 400));
      setSidebarWidth(newW);
    };

    const onUp = () => {
      setIsResizingSidebar(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div className="ide-root">
      <TitleBar />
      
      <div className="ide-body">
        <ActivityBar />
        
        <Sidebar />
        
        {/* Editor Resizer */}
        {sidebarVisible && (
          <div
            onMouseDown={startSidebarResize}
            style={{
              width: 4,
              cursor: 'ew-resize',
              background: isResizingSidebar ? 'var(--accent)' : 'transparent',
              transition: 'background var(--transition-fast)',
              zIndex: 50,
            }}
            onMouseEnter={(e) => {
              if (!isResizingSidebar) e.currentTarget.style.background = 'var(--accent)';
            }}
            onMouseLeave={(e) => {
              if (!isResizingSidebar) e.currentTarget.style.background = 'transparent';
            }}
          />
        )}
        
        <div className="ide-main">
          <div className="ide-editor-area">
            {hasOpenFiles ? (
              <>
                <EditorTabs />
                <EditorBreadcrumb />
                <CodeEditor />
              </>
            ) : (
              <WelcomeScreen />
            )}
          </div>
          
          <BottomPanelComponent />
        </div>
        
        <AIPanel />
      </div>
      
      <StatusBar />
      
      <CommandPalette />
      <QuickOpen />
      <SettingsModal />
      {openFolderOpen && <OpenFolderDialog onClose={() => setOpenFolderOpen(false)} />}
    </div>
  );
}
