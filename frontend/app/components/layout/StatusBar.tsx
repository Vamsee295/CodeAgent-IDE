'use client';

import React from 'react';
import { GitBranch, Folder } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

export default function StatusBar() {
  const gitBranch          = useIDEStore((s) => s.gitBranch);
  const cursorLine         = useIDEStore((s) => s.cursorLine);
  const cursorColumn       = useIDEStore((s) => s.cursorColumn);
  const encoding           = useIDEStore((s) => s.encoding);
  const language           = useIDEStore((s) => s.language);
  const providers          = useIDEStore((s) => s.providers);
  const toggleBottomPanel  = useIDEStore((s) => s.toggleBottomPanel);
  const toggleSettings     = useIDEStore((s) => s.toggleSettings);
  const workspaceName      = useIDEStore((s) => s.workspaceName);
  const workspaceRoot      = useIDEStore((s) => s.workspaceRoot);
  const detectedProjectTypes = useIDEStore((s) => s.detectedProjectTypes);
  const gitDetected        = useIDEStore((s) => s.gitDetected);

  const isAIConnected = providers.some((p) => p.isConnected);

  return (
    <div className="ide-status-bar">
      {/* Left group */}
      <div className="status-bar-group">
        {gitDetected && (
          <div className="status-item clickable">
            <GitBranch size={11} />
            <span>{gitBranch}</span>
          </div>
        )}
        {workspaceName && (
          <div className="status-item" title={workspaceRoot || undefined}>
            <Folder size={11} />
            <span>{workspaceName}</span>
          </div>
        )}
        {detectedProjectTypes.slice(0, 2).map((type) => (
          <div key={type} className="status-item" style={{ color: 'var(--text-muted)', fontSize: 10 }}>
            <span>{type}</span>
          </div>
        ))}
        <div className="status-item clickable" onClick={toggleBottomPanel}>
          <span>⊘ 0</span>
          <span style={{ marginLeft: 6 }}>⚠ 0</span>
        </div>
      </div>

      {/* Right group */}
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
        <div className="status-item clickable" onClick={toggleSettings}>
          <span className={`status-dot ${isAIConnected ? 'connected' : 'disconnected'}`} />
          <span>{isAIConnected ? 'AI Online' : 'AI Offline'}</span>
        </div>
      </div>
    </div>
  );
}
