'use client';

import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useIDEStore } from '../../stores/ideStore';

export default function EditorBreadcrumb() {
  const openTabs = useIDEStore((s) => s.openTabs);
  const activeTabId = useIDEStore((s) => s.activeTabId);
  const projectName = useIDEStore((s) => s.projectName);

  const activeTab = openTabs.find((t) => t.id === activeTabId);

  if (!activeTab) return null;

  // Split path into segments. e.g. "frontend/src/App.tsx" -> ["frontend", "src", "App.tsx"]
  // If path is just "App.tsx", segments -> ["App.tsx"]
  // Assuming path is posix style for now. If it has backslashes, normalize first.
  const normalizedPath = activeTab.path.replace(/\\/g, '/');
  const segments = normalizedPath.split('/').filter(Boolean);

  return (
    <div className="editor-breadcrumb">
      <span className="breadcrumb-segment">{projectName || 'Project'}</span>
      {segments.map((segment, index) => (
        <React.Fragment key={index}>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <span className={`breadcrumb-segment ${index === segments.length - 1 ? 'active' : ''}`}>
            {segment}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
