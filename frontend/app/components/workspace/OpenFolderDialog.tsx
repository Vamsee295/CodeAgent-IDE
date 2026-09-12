'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FolderOpen, ArrowRight, X, AlertCircle, Clock, Folder } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

interface Props {
  onClose: () => void;
}

function formatRelativeTime(ts: number): string {
  const diff = Date.now() / 1000 - ts;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(ts * 1000).toLocaleDateString();
}

export default function OpenFolderDialog({ onClose }: Props) {
  const [path, setPath] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const openWorkspace = useIDEStore((s) => s.openWorkspace);
  const workspaceLoading = useIDEStore((s) => s.workspaceLoading);
  const workspaceError = useIDEStore((s) => s.workspaceError);
  const recentProjects = useIDEStore((s) => s.recentProjects);
  const fetchRecentProjects = useIDEStore((s) => s.fetchRecentProjects);
  const removeRecentProject = useIDEStore((s) => s.removeRecentProject);

  useEffect(() => {
    fetchRecentProjects();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [fetchRecentProjects]);

  // Sync backend error to local error state
  useEffect(() => {
    if (workspaceError) setError(workspaceError);
  }, [workspaceError]);

  const handleOpen = useCallback(async (folderPath?: string) => {
    const targetPath = folderPath ?? path.trim();
    if (!targetPath) {
      setError('Please enter a folder path');
      return;
    }
    setError('');
    await openWorkspace(targetPath);
    // If no error was set by the action, close the dialog
    if (!useIDEStore.getState().workspaceError) {
      onClose();
    }
  }, [path, openWorkspace, onClose]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleOpen();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div
      className="command-palette-overlay"
      onClick={onClose}
      style={{ alignItems: 'flex-start', paddingTop: '10vh' }}
    >
      <div
        className="command-palette"
        onClick={(e) => e.stopPropagation()}
        style={{ width: 560, maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <FolderOpen size={16} style={{ color: 'var(--accent)' }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Open Folder</span>
            <button
              onClick={onClose}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
            >
              <X size={15} />
            </button>
          </div>
          {/* Path input */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              ref={inputRef}
              value={path}
              onChange={(e) => { setPath(e.target.value); setError(''); }}
              onKeyDown={handleKeyDown}
              placeholder="Paste folder path — e.g. D:\Projects\MyProject"
              style={{
                flex: 1,
                background: 'var(--bg-input)',
                border: `1px solid ${error ? 'var(--error)' : 'var(--border-default)'}`,
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontSize: 13,
                padding: '7px 10px',
                outline: 'none',
                fontFamily: 'var(--font-mono)',
              }}
            />
            <button
              onClick={() => handleOpen()}
              disabled={workspaceLoading || !path.trim()}
              style={{
                background: 'var(--accent)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                color: '#fff',
                fontSize: 12,
                fontWeight: 600,
                padding: '7px 14px',
                cursor: workspaceLoading || !path.trim() ? 'not-allowed' : 'pointer',
                opacity: workspaceLoading || !path.trim() ? 0.5 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                whiteSpace: 'nowrap',
              }}
            >
              {workspaceLoading ? 'Opening…' : <><ArrowRight size={13} /> Open</>}
            </button>
          </div>
          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, color: 'var(--error)', fontSize: 12 }}>
              <AlertCircle size={12} />
              {error}
            </div>
          )}
          <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-disabled)' }}>
            Tip: Copy a folder path from File Explorer's address bar and paste it here.
          </div>
        </div>

        {/* Recent projects */}
        {recentProjects.length > 0 && (
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <div style={{ padding: '8px 16px 4px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Recent
            </div>
            {recentProjects.map((project) => (
              <div
                key={project.path}
                className="command-item"
                style={{ padding: '7px 16px', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                onClick={() => handleOpen(project.path)}
              >
                <Folder size={14} style={{ color: '#e8a87c', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {project.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}>
                    {project.path}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-disabled)', fontSize: 11, flexShrink: 0 }}>
                  <Clock size={10} />
                  {formatRelativeTime(project.lastOpened)}
                </div>
                <button
                  title="Remove from recents"
                  onClick={(e) => { e.stopPropagation(); removeRecentProject(project.path); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-disabled)', display: 'flex', padding: 2, borderRadius: 2 }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--error)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-disabled)')}
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
