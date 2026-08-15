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
  const openFile = useIDEStore((s) => s.openFile);
  const activeTabId = useIDEStore((s) => s.activeTabId);

  const handleClick = () => {
    if (node.isDir) {
      toggleFolder(node.path);
    } else {
      const tab: FileTab = {
        id: node.path,
        name: node.name,
        path: node.path,
        language: detectLanguage(node.name),
        content: '',
        isUnsaved: false,
      };
      openFile(tab);
    }
  };

  const isActive = !node.isDir && activeTabId === node.path;

  return (
    <>
      <div
        className={`file-tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: 12 + depth * 16 }}
        onClick={handleClick}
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
  const setFileTree = useIDEStore((s) => s.setFileTree);
  const projectName = useIDEStore((s) => s.projectName);

  if (!sidebarVisible) return null;

  const panelTitle: Record<string, string> = {
    explorer: 'Explorer',
    search: 'Search',
    git: 'Source Control',
    extensions: 'Extensions',
    ai: 'AI Assistant',
  };

  // Demo file tree if no project loaded
  React.useEffect(() => {
    if (fileTree.length === 0) {
      setFileTree([
        {
          name: 'src',
          path: '/src',
          isDir: true,
          isExpanded: true,
          children: [
            {
              name: 'components',
              path: '/src/components',
              isDir: true,
              isExpanded: false,
              children: [
                { name: 'Button.tsx', path: '/src/components/Button.tsx', isDir: false },
                { name: 'Header.tsx', path: '/src/components/Header.tsx', isDir: false },
                { name: 'Sidebar.tsx', path: '/src/components/Sidebar.tsx', isDir: false },
              ],
            },
            {
              name: 'pages',
              path: '/src/pages',
              isDir: true,
              isExpanded: false,
              children: [
                { name: 'index.tsx', path: '/src/pages/index.tsx', isDir: false },
                { name: 'dashboard.tsx', path: '/src/pages/dashboard.tsx', isDir: false },
              ],
            },
            { name: 'App.tsx', path: '/src/App.tsx', isDir: false },
            { name: 'main.ts', path: '/src/main.ts', isDir: false },
          ],
        },
        {
          name: 'public',
          path: '/public',
          isDir: true,
          isExpanded: false,
          children: [
            { name: 'favicon.ico', path: '/public/favicon.ico', isDir: false },
          ],
        },
        { name: 'package.json', path: '/package.json', isDir: false },
        { name: 'tsconfig.json', path: '/tsconfig.json', isDir: false },
        { name: 'README.md', path: '/README.md', isDir: false },
        { name: '.gitignore', path: '/.gitignore', isDir: false },
      ]);
    }
  }, [fileTree.length, setFileTree]);

  return (
    <div className="ide-sidebar">
      <div className="sidebar-header">
        <span className="sidebar-title">
          {projectName || panelTitle[activeSidebarPanel] || 'Explorer'}
        </span>
        {activeSidebarPanel === 'explorer' && (
          <div style={{ display: 'flex', gap: 2 }}>
            <button className="icon-btn" title="New File" aria-label="New File">
              <FilePlus size={15} />
            </button>
            <button className="icon-btn" title="New Folder" aria-label="New Folder">
              <FolderPlus size={15} />
            </button>
            <button className="icon-btn" title="Refresh" aria-label="Refresh">
              <RefreshCw size={14} />
            </button>
          </div>
        )}
      </div>
      <div className="sidebar-content">
        {activeSidebarPanel === 'explorer' && (
          <>
            {fileTree.map((node) => (
              <FileTreeItem key={node.path} node={node} depth={0} />
            ))}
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
    </div>
  );
}
