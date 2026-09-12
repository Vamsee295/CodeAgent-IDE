'use client';

import React from 'react';
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  RefreshCw,
  FilePlus,
  FolderPlus,
  Search,
  GitBranch,
  Blocks,
  Sparkles,
} from 'lucide-react';
import { useIDEStore, FileNode, FileTab } from '../../stores/ideStore';
import OpenFolderDialog from '../workspace/OpenFolderDialog';

// Detect language from file extension
function detectLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescriptreact', js: 'javascript', jsx: 'javascriptreact',
    py: 'python', json: 'json', md: 'markdown', css: 'css', scss: 'scss',
    html: 'html', yml: 'yaml', yaml: 'yaml', toml: 'toml', sh: 'shell',
    sql: 'sql', rs: 'rust', go: 'go', java: 'java', cpp: 'cpp', c: 'c',
    txt: 'plaintext', gitignore: 'plaintext', env: 'plaintext',
  };
  return map[ext] || 'plaintext';
}

// Color map for file icons
function getFileIconColor(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const colors: Record<string, string> = {
    ts: '#3178c6', tsx: '#3178c6', js: '#f7df1e', jsx: '#f7df1e',
    py: '#3776ab', json: '#cbcb41', css: '#563d7c', scss: '#c6538c',
    html: '#e34c26', md: '#519aba', yml: '#cb171e', yaml: '#cb171e',
    rs: '#dea584', go: '#00add8',
  };
  return colors[ext] || 'var(--text-muted)';
}

function FileTreeItem({
  node,
  depth,
}: {
  node: FileNode;
  depth: number;
}) {
  const toggleFolder = useIDEStore((s) => s.toggleFolder);
  const fetchFileContent = useIDEStore((s) => s.fetchFileContent);
  const activeTabId = useIDEStore((s) => s.activeTabId);
  const selectedNodePath = useIDEStore((s) => s.selectedNodePath);
  const setSelectedNodePath = useIDEStore((s) => s.setSelectedNodePath);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNodePath(node.path);
    if (node.isDir) {
      toggleFolder(node.path);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!node.isDir) {
      const tab: FileTab = {
        id: node.path,
        name: node.name,
        path: node.path,
        language: detectLanguage(node.name),
        content: '',
        isUnsaved: false,
      };
      fetchFileContent(tab);
    }
  };

  // If a file is open in editor, maybe highlight it? Or just rely on selectedNodePath.
  const isActive = selectedNodePath === node.path || (!node.isDir && activeTabId === node.path);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedNodePath(node.path);
    // Ideally open a context menu at e.clientX, e.clientY here
    // But since we want to keep it simple, we could trigger a custom event
    const event = new CustomEvent('ide-context-menu', {
      detail: { x: e.clientX, y: e.clientY, path: node.path, isDir: node.isDir }
    });
    window.dispatchEvent(event);
  };

  return (
    <>
      <div
        className={`file-tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: 12 + depth * 16 }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
      >
        {node.isDir ? (
          <>
            <span className="icon" style={{ color: 'var(--text-muted)' }}>
              {node.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </span>
            <span className="icon" style={{ color: '#e8a87c' }}>
              {node.isExpanded ? <FolderOpen size={15} /> : <Folder size={15} />}
            </span>
          </>
        ) : (
          <>
            <span className="icon" style={{ width: 14 }} />
            <span className="icon" style={{ color: getFileIconColor(node.name) }}>
              <File size={15} />
            </span>
          </>
        )}
        <span style={{ fontSize: 13 }}>{node.name}</span>
      </div>
      {node.isDir && node.isExpanded && node.children?.map((child) => (
        <FileTreeItem key={child.path} node={child} depth={depth + 1} />
      ))}
    </>
  );
}

export default function Sidebar() {
  const activeSidebarPanel = useIDEStore((s) => s.activeSidebarPanel);
  const sidebarVisible = useIDEStore((s) => s.sidebarVisible);
  const fileTree = useIDEStore((s) => s.fileTree);
  const fetchFileTree = useIDEStore((s) => s.fetchFileTree);
  const workspaceName = useIDEStore((s) => s.workspaceName);
  const workspaceRoot = useIDEStore((s) => s.workspaceRoot);
  const loadWorkspaceFromBackend = useIDEStore((s) => s.loadWorkspaceFromBackend);
  const sidebarWidth = useIDEStore((s) => s.sidebarWidth);
  const selectedNodePath = useIDEStore((s) => s.selectedNodePath);

  const [contextMenu, setContextMenu] = React.useState<{ x: number, y: number, path: string, isDir: boolean } | null>(null);
  const [showOpenFolder, setShowOpenFolder] = React.useState(false);

  if (!sidebarVisible) return null;

  const panelTitle: Record<string, string> = {
    explorer: 'Explorer',
    search: 'Search',
    git: 'Source Control',
    extensions: 'Extensions',
    ai: 'AI Assistant',
  };

  // Load workspace from backend on mount, then fetch tree
  React.useEffect(() => {
    loadWorkspaceFromBackend().then(() => {
      if (fileTree.length === 0) fetchFileTree();
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    const handleContextMenuEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      setContextMenu(customEvent.detail);
    };
    const handleClickOutside = () => setContextMenu(null);
    window.addEventListener('ide-context-menu', handleContextMenuEvent);
    window.addEventListener('click', handleClickOutside);
    window.addEventListener('contextmenu', handleClickOutside);
    return () => {
      window.removeEventListener('ide-context-menu', handleContextMenuEvent);
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('contextmenu', handleClickOutside);
    };
  }, []);

  return (
    <>
    <div className="ide-sidebar" style={{ width: sidebarWidth, minWidth: sidebarWidth }}>
      <div className="sidebar-header">
        <span className="sidebar-title" title={workspaceRoot || undefined}>
          {workspaceName
            ? workspaceName.toUpperCase()
            : panelTitle[activeSidebarPanel] || 'Explorer'}
        </span>
        {activeSidebarPanel === 'explorer' && (
          <div style={{ display: 'flex', gap: 2 }}>
            <button className="icon-btn" title="New File" aria-label="New File" onClick={() => {
              const rootPath = fileTree.length > 0 ? fileTree[0].path.substring(0, Math.max(fileTree[0].path.lastIndexOf('/'), fileTree[0].path.lastIndexOf('\\'))) : '';
              const name = prompt('New file name:');
              if (name && rootPath) useIDEStore.getState().createNode(`${rootPath}/${name}`, false);
            }}>
              <FilePlus size={15} />
            </button>
            <button className="icon-btn" title="New Folder" aria-label="New Folder" onClick={() => {
              const rootPath = fileTree.length > 0 ? fileTree[0].path.substring(0, Math.max(fileTree[0].path.lastIndexOf('/'), fileTree[0].path.lastIndexOf('\\'))) : '';
              const name = prompt('New folder name:');
              if (name && rootPath) useIDEStore.getState().createNode(`${rootPath}/${name}`, true);
            }}>
              <FolderPlus size={15} />
            </button>
            <button className="icon-btn" onClick={fetchFileTree} title="Refresh" aria-label="Refresh">
              <RefreshCw size={14} />
            </button>
          </div>
        )}
      </div>
      <div className="sidebar-content">
        {activeSidebarPanel === 'explorer' && (
          <>
            {fileTree.length === 0 && !workspaceRoot ? (
              /* No workspace open — prompt to open one */
              <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  No folder open.
                </span>
                <button
                  onClick={() => setShowOpenFolder(true)}
                  style={{
                    background: 'var(--accent)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    padding: '5px 12px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <FolderOpen size={13} /> Open Folder
                </button>
              </div>
            ) : (
              fileTree.map((node) => (
                <FileTreeItem key={node.path} node={node} depth={0} />
              ))
            )}
          </>
        )}
        {activeSidebarPanel === 'search' && (
          <div className="empty-state">
            <Search size={32} className="icon" />
            <p>Search across files</p>
          </div>
        )}
        {activeSidebarPanel === 'git' && (
          <div className="empty-state">
            <GitBranch size={32} className="icon" />
            <p>No repository detected</p>
          </div>
        )}
        {activeSidebarPanel === 'extensions' && (
          <div className="empty-state">
            <Blocks size={32} className="icon" />
            <p>Extensions coming soon</p>
          </div>
        )}
        {activeSidebarPanel === 'ai' && (
          <div className="empty-state">
            <Sparkles size={32} className="icon" />
            <p>Open AI panel to get started</p>
          </div>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            padding: 4,
            zIndex: 9999,
            minWidth: 160,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="command-item" onClick={() => {
            const name = prompt('New file name:');
            if (name) useIDEStore.getState().createNode(`${contextMenu.path}/${name}`, false);
            setContextMenu(null);
          }}>New File</div>
          <div className="command-item" onClick={() => {
            const name = prompt('New folder name:');
            if (name) useIDEStore.getState().createNode(`${contextMenu.path}/${name}`, true);
            setContextMenu(null);
          }}>New Folder</div>
          <div className="divider" style={{ margin: '4px 0' }} />
          <div className="command-item" onClick={() => {
            const name = prompt('New name:', contextMenu.path.split(/[/\\]/).pop());
            if (name) {
              const dir = contextMenu.path.substring(0, Math.max(contextMenu.path.lastIndexOf('/'), contextMenu.path.lastIndexOf('\\')));
              useIDEStore.getState().renameNode(contextMenu.path, `${dir}/${name}`);
            }
            setContextMenu(null);
          }}>Rename</div>
          <div className="command-item" onClick={() => {
            if (confirm(`Are you sure you want to delete ${contextMenu.path}?`)) {
              useIDEStore.getState().deleteNode(contextMenu.path);
            }
            setContextMenu(null);
          }} style={{ color: 'var(--error)' }}>Delete</div>
          <div className="divider" style={{ margin: '4px 0' }} />
          <div className="command-item" onClick={() => {
            navigator.clipboard.writeText(contextMenu.path);
            setContextMenu(null);
          }}>Copy Path</div>
        </div>
      )}
    </div>

    {/* Open Folder Dialog rendered outside sidebar */}
    {showOpenFolder && <OpenFolderDialog onClose={() => setShowOpenFolder(false)} />}
    </>
  );
}
