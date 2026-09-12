'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { File } from 'lucide-react';
import { useIDEStore, FileNode } from '../../stores/ideStore';

export default function QuickOpen() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const fileTree = useIDEStore((s) => s.fileTree);
  const fetchFileContent = useIDEStore((s) => s.fetchFileContent);

  // Flatten file tree to list of files
  const flattenTree = useCallback((nodes: FileNode[], prefix = ''): { node: FileNode; path: string }[] => {
    let result: { node: FileNode; path: string }[] = [];
    for (const node of nodes) {
      if (node.isDir) {
        if (node.children) {
          result = result.concat(flattenTree(node.children, prefix + node.name + '/'));
        }
      } else {
        result.push({ node, path: prefix + node.name });
      }
    }
    return result;
  }, []);

  const allFiles = React.useMemo(() => flattenTree(fileTree), [fileTree, flattenTree]);

  const filtered = query
    ? allFiles.filter((f) => f.path.toLowerCase().includes(query.toLowerCase()))
    : allFiles;

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'p' && !e.shiftKey) {
        e.preventDefault();
        setIsOpen(true);
      }
    };
    const openHandler = () => setIsOpen(true);
    
    window.addEventListener('keydown', handler);
    window.addEventListener('ide:openQuickOpen', openHandler);
    return () => {
      window.removeEventListener('keydown', handler);
      window.removeEventListener('ide:openQuickOpen', openHandler);
    };
  }, []);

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
        const selected = filtered[selectedIndex];
        if (selected) {
          const extension = selected.node.name.split('.').pop() || 'txt';
          fetchFileContent({
            id: selected.node.path,
            name: selected.node.name,
            path: selected.node.path,
            language: extension,
            content: '', // Will be fetched
            isUnsaved: false,
          });
          setIsOpen(false);
        }
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    },
    [filtered, selectedIndex, fetchFileContent]
  );

  if (!isOpen) return null;

  return (
    <div className="command-palette-overlay" onClick={() => setIsOpen(false)}>
      <div className="command-palette" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search files by name (Escape to close)"
        />
        <div className="command-list">
          {filtered.slice(0, 50).map((file, index) => (
            <div
              key={file.node.path}
              className={`command-item ${index === selectedIndex ? 'selected' : ''}`}
              onClick={() => {
                const extension = file.node.name.split('.').pop() || 'txt';
                fetchFileContent({
                  id: file.node.path,
                  name: file.node.name,
                  path: file.node.path,
                  language: extension,
                  content: '',
                  isUnsaved: false,
                });
                setIsOpen(false);
              }}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <span style={{ color: 'var(--text-muted)' }}><File size={15} /></span>
              <span>{file.node.name}</span>
              <span className="shortcut" style={{ marginLeft: 'auto', opacity: 0.6 }}>{file.path}</span>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-disabled)', fontSize: 13 }}>
              No files found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
