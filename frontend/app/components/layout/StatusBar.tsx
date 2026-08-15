'use client';

import React from 'react';
import {
  GitBranch,
  AlertTriangle,
  XCircle,
  Sparkles,
  Bell,
} from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

export default function StatusBar() {
  const gitBranch = useIDEStore((s) => s.gitBranch);
  const cursorLine = useIDEStore((s) => s.cursorLine);
  const cursorColumn = useIDEStore((s) => s.cursorColumn);
  const encoding = useIDEStore((s) => s.encoding);
  const language = useIDEStore((s) => s.language);
  const providers = useIDEStore((s) => s.providers);
  const toggleBottomPanel = useIDEStore((s) => s.toggleBottomPanel);

  const connectedProviders = providers.filter((p) => p.isConnected);
  const isAIConnected = connectedProviders.length > 0;

  return (
    <div className="ide-status-bar">
      <div className="status-bar-group">
        <div className="status-item clickable">
          <GitBranch size={12} />
          <span>{gitBranch}</span>
        </div>
        <div className="status-item clickable" onClick={toggleBottomPanel}>
          <XCircle size={12} />
          <span>0</span>
          <AlertTriangle size={12} style={{ marginLeft: 4 }} />
          <span>0</span>
        </div>
      </div>
      <div className="status-bar-group">
        <div className="status-item">
          <span>Ln {cursorLine}, Col {cursorColumn}</span>
        </div>
        <div className="status-item">
          <span>Spaces: 2</span>
        </div>
        <div className="status-item">
          <span>{encoding}</span>
        </div>
        <div className="status-item">
          <span>{language}</span>
        </div>
        <div className="status-item clickable">
          <Sparkles size={11} />
          <span className={`status-dot ${isAIConnected ? 'connected' : 'disconnected'}`} />
          <span>{isAIConnected ? 'AI Connected' : 'AI Offline'}</span>
        </div>
        <div className="status-item clickable">
          <Bell size={12} />
        </div>
      </div>
    </div>
  );
}
