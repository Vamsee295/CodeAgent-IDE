'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useIDEStore } from '../../stores/ideStore';
import { setEditorInstance } from '../../core/monacoInstance';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

export default function CodeEditor() {
  const openTabs = useIDEStore((s) => s.openTabs);
  const activeTabId = useIDEStore((s) => s.activeTabId);
  const updateFileContent = useIDEStore((s) => s.updateFileContent);

  const activeTab = openTabs.find((t) => t.id === activeTabId);

  if (!activeTab) return null;

  return (
    <div className="editor-content">
      <MonacoEditor
        height="100%"
        language={activeTab.language}
        value={activeTab.content}
        theme="vs-dark"
        onChange={(value) => {
          if (value !== undefined) {
            updateFileContent(activeTab.id, value);
          }
        }}
        options={{
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
          fontLigatures: true,
          minimap: { enabled: true, scale: 1 },
          scrollBeyondLastLine: false,
          renderWhitespace: 'selection',
          lineNumbers: 'on',
          glyphMargin: false,
          folding: true,
          lineDecorationsWidth: 10,
          lineNumbersMinChars: 3,
          wordWrap: 'off',
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true, indentation: true },
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          padding: { top: 12 },
          overviewRulerBorder: false,
          hideCursorInOverviewRuler: true,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
            verticalSliderSize: 8,
          },
        }}
        beforeMount={(monaco) => {
          // Define a custom dark theme that matches our IDE
          monaco.editor.defineTheme('codeagent-dark', {
            base: 'vs-dark',
            inherit: true,
            rules: [],
            colors: {
              'editor.background': '#111111',
              'editor.foreground': '#e4e4e7',
              'editorCursor.foreground': '#3b82f6',
              'editor.lineHighlightBackground': '#1a1a1a',
              'editor.selectionBackground': '#3b82f633',
              'editor.inactiveSelectionBackground': '#3b82f61a',
              'editorLineNumber.foreground': '#52525b',
              'editorLineNumber.activeForeground': '#a1a1aa',
              'editorIndentGuide.background': '#ffffff0d',
              'editorIndentGuide.activeBackground': '#ffffff1a',
              'editorWidget.background': '#161616',
              'editorWidget.border': '#ffffff14',
              'editorSuggestWidget.background': '#161616',
              'editorSuggestWidget.border': '#ffffff14',
              'editorSuggestWidget.selectedBackground': '#252525',
              'scrollbarSlider.background': '#ffffff14',
              'scrollbarSlider.hoverBackground': '#ffffff26',
              'scrollbarSlider.activeBackground': '#ffffff33',
              'minimap.background': '#0f0f0f',
            },
          });
        }}
        onMount={(editor, monaco) => {
          monaco.editor.setTheme('codeagent-dark');
          setEditorInstance(editor);
          
          editor.onDidChangeCursorPosition((e) => {
            useIDEStore.setState({
              cursorLine: e.position.lineNumber,
              cursorColumn: e.position.column
            });
          });
        }}
      />
    </div>
  );
}
