'use client';

import React from 'react';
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
import SettingsModal from './components/settings/SettingsModal';
import { useIDEStore } from './stores/ideStore';

export default function IDELayout() {
  const openTabs = useIDEStore((s) => s.openTabs);
  const activeTabId = useIDEStore((s) => s.activeTabId);
  
  const hasOpenFiles = openTabs.length > 0 && activeTabId !== null;

  return (
    <div className="ide-root">
      <TitleBar />
      
      <div className="ide-body">
        <ActivityBar />
        
        <Sidebar />
        
        {/* Editor Resizer could go here in future */}
        
        <div className="ide-main">
          <div className="ide-editor-area">
            {hasOpenFiles ? (
              <>
                <EditorTabs />
                <CodeEditor />
              </>
            ) : (
              <WelcomeScreen />
            )}
          </div>
          
          {/* Bottom Panel Resizer could go here in future */}
          
          <BottomPanelComponent />
        </div>
        
        {/* AI Panel Resizer could go here in future */}
        
        <AIPanel />
      </div>
      
      <StatusBar />
      
      <CommandPalette />
      <SettingsModal />
    </div>
  );
}
