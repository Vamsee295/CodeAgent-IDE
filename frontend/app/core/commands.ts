/**
 * Central Command Registry for CodeAgent IDE
 * ─────────────────────────────────────────────────────────────────────────
 * All IDE actions are registered here as CommandDef entries.
 * The hook useCommandRegistry() in this file binds them to live actions.
 *
 * This is the single source of truth for:
 *   – Keyboard shortcuts
 *   – Menu bar entries
 *   – Command Palette entries
 */

'use client';

import { useMemo } from 'react';
import { useIDEStore } from '../stores/ideStore';
import { triggerEditorAction } from './monacoInstance';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CommandDef {
  id: string;
  label: string;
  category: string;
  keybinding?: string;
  description?: string;
}

export interface RegisteredCommand extends CommandDef {
  action: () => void;
}

// ─── Command Definitions ──────────────────────────────────────────────────────

export const COMMANDS: CommandDef[] = [
  // === CodeAgent Application ===
  { id: 'app.about',            label: 'About CodeAgent',         category: 'CodeAgent' },
  { id: 'app.settings',         label: 'Settings',                category: 'CodeAgent', keybinding: 'Ctrl+,' },
  { id: 'app.keyboardShortcuts',label: 'Keyboard Shortcuts',      category: 'CodeAgent', keybinding: 'Ctrl+K Ctrl+S' },
  { id: 'app.commandPalette',   label: 'Command Palette',         category: 'CodeAgent', keybinding: 'Ctrl+Shift+P' },
  { id: 'app.reload',           label: 'Reload Window',           category: 'CodeAgent' },

  // === File ===
  { id: 'file.new',             label: 'New Text File',           category: 'File',      keybinding: 'Ctrl+N' },
  { id: 'file.openFile',        label: 'Open File...',            category: 'File',      keybinding: 'Ctrl+O' },
  { id: 'file.openFolder',      label: 'Open Folder...',          category: 'File' },
  { id: 'file.save',            label: 'Save',                    category: 'File',      keybinding: 'Ctrl+S' },
  { id: 'file.saveAs',          label: 'Save As...',              category: 'File',      keybinding: 'Ctrl+Shift+S' },
  { id: 'file.saveAll',         label: 'Save All',                category: 'File' },
  { id: 'file.revertFile',      label: 'Revert File',             category: 'File' },
  { id: 'file.close',           label: 'Close Editor',            category: 'File',      keybinding: 'Ctrl+W' },
  { id: 'file.closeFolder',     label: 'Close Folder',            category: 'File' },

  // === Edit ===
  { id: 'edit.undo',            label: 'Undo',                    category: 'Edit',      keybinding: 'Ctrl+Z' },
  { id: 'edit.redo',            label: 'Redo',                    category: 'Edit',      keybinding: 'Ctrl+Y' },
  { id: 'edit.cut',             label: 'Cut',                     category: 'Edit',      keybinding: 'Ctrl+X' },
  { id: 'edit.copy',            label: 'Copy',                    category: 'Edit',      keybinding: 'Ctrl+C' },
  { id: 'edit.paste',           label: 'Paste',                   category: 'Edit',      keybinding: 'Ctrl+V' },
  { id: 'edit.find',            label: 'Find',                    category: 'Edit',      keybinding: 'Ctrl+F' },
  { id: 'edit.replace',         label: 'Replace',                 category: 'Edit',      keybinding: 'Ctrl+H' },
  { id: 'edit.findInFiles',     label: 'Find in Files',           category: 'Edit',      keybinding: 'Ctrl+Shift+F' },
  { id: 'edit.selectAll',       label: 'Select All',              category: 'Edit',      keybinding: 'Ctrl+A' },
  { id: 'edit.toggleLineComment',     label: 'Toggle Line Comment',     category: 'Edit', keybinding: 'Ctrl+/' },
  { id: 'edit.toggleBlockComment',    label: 'Toggle Block Comment',    category: 'Edit' },

  // === Selection ===
  { id: 'selection.selectAll',          label: 'Select All',               category: 'Selection', keybinding: 'Ctrl+A' },
  { id: 'selection.expandSelection',    label: 'Expand Selection',         category: 'Selection', keybinding: 'Shift+Alt+Right' },
  { id: 'selection.shrinkSelection',    label: 'Shrink Selection',         category: 'Selection', keybinding: 'Shift+Alt+Left' },
  { id: 'selection.copyLineUp',         label: 'Copy Line Up',             category: 'Selection', keybinding: 'Alt+Shift+Up' },
  { id: 'selection.copyLineDown',       label: 'Copy Line Down',           category: 'Selection', keybinding: 'Alt+Shift+Down' },
  { id: 'selection.moveLineUp',         label: 'Move Line Up',             category: 'Selection', keybinding: 'Alt+Up' },
  { id: 'selection.moveLineDown',       label: 'Move Line Down',           category: 'Selection', keybinding: 'Alt+Down' },
  { id: 'selection.addNextOccurrence',  label: 'Add Next Occurrence',      category: 'Selection', keybinding: 'Ctrl+D' },
  { id: 'selection.selectAllOccurrences', label: 'Select All Occurrences', category: 'Selection', keybinding: 'Ctrl+Shift+L' },

  // === View ===
  { id: 'view.commandPalette',  label: 'Command Palette',         category: 'View',      keybinding: 'Ctrl+Shift+P' },
  { id: 'view.explorer',        label: 'Explorer',                category: 'View',      keybinding: 'Ctrl+Shift+E' },
  { id: 'view.toggleSidebar',   label: 'Toggle Primary Sidebar',  category: 'View',      keybinding: 'Ctrl+B' },
  { id: 'view.toggleAIPanel',   label: 'Toggle AI Panel',         category: 'View',      keybinding: 'Ctrl+Shift+L' },
  { id: 'view.toggleTerminal',  label: 'Toggle Terminal',         category: 'View',      keybinding: 'Ctrl+J' },
  { id: 'view.toggleProblems',  label: 'Toggle Problems',         category: 'View' },
  { id: 'view.toggleOutput',    label: 'Toggle Output',           category: 'View' },
  { id: 'view.splitEditor',     label: 'Split Editor',            category: 'View' },
  { id: 'view.settings',        label: 'Open Settings',           category: 'View',      keybinding: 'Ctrl+,' },

  // === Go ===
  { id: 'go.back',              label: 'Back',                    category: 'Go' },
  { id: 'go.forward',           label: 'Forward',                 category: 'Go' },
  { id: 'go.quickOpen',         label: 'Go to File...',           category: 'Go',        keybinding: 'Ctrl+P' },
  { id: 'go.goToLine',          label: 'Go to Line/Column...',    category: 'Go',        keybinding: 'Ctrl+G' },
  { id: 'go.goToDefinition',    label: 'Go to Definition',        category: 'Go',        keybinding: 'F12' },
  { id: 'go.goToReferences',    label: 'Go to References',        category: 'Go',        keybinding: 'Shift+F12' },
  { id: 'go.goToSymbol',        label: 'Go to Symbol...',         category: 'Go',        keybinding: 'Ctrl+Shift+O' },

  // === Run ===
  { id: 'run.start',            label: 'Start Debugging',         category: 'Run',       keybinding: 'F5' },
  { id: 'run.runWithout',       label: 'Run Without Debugging',   category: 'Run',       keybinding: 'Ctrl+F5' },
  { id: 'run.stop',             label: 'Stop Debugging',          category: 'Run',       keybinding: 'Shift+F5' },
  { id: 'run.restart',          label: 'Restart Debugging',       category: 'Run' },
  { id: 'run.runTask',          label: 'Run Task...',             category: 'Run' },
  { id: 'run.buildTask',        label: 'Run Build Task',          category: 'Run', keybinding: 'Ctrl+Shift+B' },

  // === Terminal ===
  { id: 'terminal.new',         label: 'New Terminal',            category: 'Terminal' },
  { id: 'terminal.kill',        label: 'Kill Terminal',           category: 'Terminal' },
  { id: 'terminal.killAll',     label: 'Kill All Terminals',      category: 'Terminal' },
  { id: 'terminal.clear',       label: 'Clear Terminal',          category: 'Terminal' },
  { id: 'terminal.focus',       label: 'Focus Terminal',          category: 'Terminal',  keybinding: 'Ctrl+`' },
  { id: 'terminal.runActiveFile', label: 'Run Active File',       category: 'Terminal' },

  // === AI ===
  { id: 'ai.openChat',          label: 'Open AI Chat',            category: 'AI',        keybinding: 'Ctrl+Shift+L' },
  { id: 'ai.explainSelection',  label: 'Explain Selection',       category: 'AI' },
  { id: 'ai.fixSelection',      label: 'Fix Selection',           category: 'AI' },
  { id: 'ai.refactorSelection', label: 'Refactor Selection',      category: 'AI' },
  { id: 'ai.generateCode',      label: 'Generate Code',           category: 'AI' },
  { id: 'ai.generateTests',     label: 'Generate Tests',          category: 'AI' },
  { id: 'ai.agentMode',         label: 'Agent Mode',              category: 'AI' },

  // === Help ===
  { id: 'help.docs',            label: 'Documentation',           category: 'Help' },
  { id: 'help.keyboardShortcuts', label: 'Keyboard Shortcuts',    category: 'Help',      keybinding: 'Ctrl+K Ctrl+S' },
  { id: 'help.commandPalette',  label: 'Command Palette',         category: 'Help',      keybinding: 'Ctrl+Shift+P' },
  { id: 'help.reportIssue',     label: 'Report Issue',            category: 'Help' },
  { id: 'help.about',           label: 'About CodeAgent',         category: 'Help' },
];

// ─── Menu Structure ──────────────────────────────────────────────────────────

export type MenuEntry =
  | { type: 'command'; commandId: string }
  | { type: 'separator' }
  | { type: 'label'; text: string };

export const MENU_STRUCTURE: Record<string, MenuEntry[]> = {
  CodeAgent: [
    { type: 'command', commandId: 'app.about' },
    { type: 'separator' },
    { type: 'command', commandId: 'app.settings' },
    { type: 'command', commandId: 'app.keyboardShortcuts' },
    { type: 'command', commandId: 'app.commandPalette' },
    { type: 'separator' },
    { type: 'command', commandId: 'app.reload' },
  ],
  File: [
    { type: 'command', commandId: 'file.new' },
    { type: 'command', commandId: 'file.openFile' },
    { type: 'command', commandId: 'file.openFolder' },
    { type: 'separator' },
    { type: 'command', commandId: 'file.save' },
    { type: 'command', commandId: 'file.saveAs' },
    { type: 'command', commandId: 'file.saveAll' },
    { type: 'separator' },
    { type: 'command', commandId: 'file.revertFile' },
    { type: 'separator' },
    { type: 'command', commandId: 'file.close' },
    { type: 'command', commandId: 'file.closeFolder' },
  ],
  Edit: [
    { type: 'command', commandId: 'edit.undo' },
    { type: 'command', commandId: 'edit.redo' },
    { type: 'separator' },
    { type: 'command', commandId: 'edit.cut' },
    { type: 'command', commandId: 'edit.copy' },
    { type: 'command', commandId: 'edit.paste' },
    { type: 'separator' },
    { type: 'command', commandId: 'edit.find' },
    { type: 'command', commandId: 'edit.replace' },
    { type: 'command', commandId: 'edit.findInFiles' },
    { type: 'separator' },
    { type: 'command', commandId: 'edit.selectAll' },
    { type: 'separator' },
    { type: 'command', commandId: 'edit.toggleLineComment' },
    { type: 'command', commandId: 'edit.toggleBlockComment' },
  ],
  Selection: [
    { type: 'command', commandId: 'selection.selectAll' },
    { type: 'separator' },
    { type: 'command', commandId: 'selection.expandSelection' },
    { type: 'command', commandId: 'selection.shrinkSelection' },
    { type: 'separator' },
    { type: 'command', commandId: 'selection.copyLineUp' },
    { type: 'command', commandId: 'selection.copyLineDown' },
    { type: 'command', commandId: 'selection.moveLineUp' },
    { type: 'command', commandId: 'selection.moveLineDown' },
    { type: 'separator' },
    { type: 'command', commandId: 'selection.addNextOccurrence' },
    { type: 'command', commandId: 'selection.selectAllOccurrences' },
  ],
  View: [
    { type: 'command', commandId: 'view.commandPalette' },
    { type: 'separator' },
    { type: 'command', commandId: 'view.explorer' },
    { type: 'command', commandId: 'view.toggleSidebar' },
    { type: 'command', commandId: 'view.toggleAIPanel' },
    { type: 'separator' },
    { type: 'command', commandId: 'view.toggleTerminal' },
    { type: 'command', commandId: 'view.toggleProblems' },
    { type: 'command', commandId: 'view.toggleOutput' },
    { type: 'separator' },
    { type: 'command', commandId: 'view.settings' },
  ],
  Go: [
    { type: 'command', commandId: 'go.back' },
    { type: 'command', commandId: 'go.forward' },
    { type: 'separator' },
    { type: 'command', commandId: 'go.quickOpen' },
    { type: 'command', commandId: 'go.goToLine' },
    { type: 'command', commandId: 'go.goToSymbol' },
    { type: 'separator' },
    { type: 'command', commandId: 'go.goToDefinition' },
    { type: 'command', commandId: 'go.goToReferences' },
  ],
  Run: [
    { type: 'command', commandId: 'run.runWithout' },
    { type: 'command', commandId: 'run.start' },
    { type: 'separator' },
    { type: 'command', commandId: 'run.stop' },
    { type: 'command', commandId: 'run.restart' },
    { type: 'separator' },
    { type: 'command', commandId: 'run.runTask' },
    { type: 'command', commandId: 'run.buildTask' },
  ],
  Terminal: [
    { type: 'command', commandId: 'terminal.new' },
    { type: 'separator' },
    { type: 'command', commandId: 'terminal.runActiveFile' },
    { type: 'separator' },
    { type: 'command', commandId: 'terminal.clear' },
    { type: 'command', commandId: 'terminal.kill' },
    { type: 'command', commandId: 'terminal.killAll' },
    { type: 'separator' },
    { type: 'command', commandId: 'terminal.focus' },
  ],
  AI: [
    { type: 'command', commandId: 'ai.openChat' },
    { type: 'separator' },
    { type: 'command', commandId: 'ai.explainSelection' },
    { type: 'command', commandId: 'ai.fixSelection' },
    { type: 'command', commandId: 'ai.refactorSelection' },
    { type: 'separator' },
    { type: 'command', commandId: 'ai.generateCode' },
    { type: 'command', commandId: 'ai.generateTests' },
    { type: 'separator' },
    { type: 'command', commandId: 'ai.agentMode' },
  ],
  Help: [
    { type: 'command', commandId: 'help.docs' },
    { type: 'separator' },
    { type: 'command', commandId: 'help.keyboardShortcuts' },
    { type: 'command', commandId: 'help.commandPalette' },
    { type: 'separator' },
    { type: 'command', commandId: 'help.reportIssue' },
    { type: 'separator' },
    { type: 'command', commandId: 'help.about' },
  ],
};

// ─── Command Registry Hook ────────────────────────────────────────────────────

/**
 * Returns the full list of registered commands with their bound actions.
 * Consume this in CommandPalette, TitleBar, and the keybinding system.
 */
export function useCommandRegistry(): RegisteredCommand[] {
  const toggleSettings      = useIDEStore((s) => s.toggleSettings);
  const toggleCommandPalette = useIDEStore((s) => s.toggleCommandPalette);
  const toggleSidebar       = useIDEStore((s) => s.toggleSidebar);
  const toggleBottomPanel   = useIDEStore((s) => s.toggleBottomPanel);
  const toggleAIPanel       = useIDEStore((s) => s.toggleAIPanel);
  const setActiveBottomPanel = useIDEStore((s) => s.setActiveBottomPanel);
  const setAIMode           = useIDEStore((s) => s.setAIMode);
  const clearAIMessages     = useIDEStore((s) => s.clearAIMessages);
  const setActiveSettingsTab = useIDEStore((s) => s.setActiveSettingsTab);
  const bottomPanelVisible  = useIDEStore((s) => s.bottomPanelVisible);
  const closeTab            = useIDEStore((s) => s.closeTab);
  const activeTabId         = useIDEStore((s) => s.activeTabId);
  const saveFileContent     = useIDEStore((s) => s.saveFileContent);

  return useMemo(() => {
    const actionMap: Record<string, () => void> = {
      // CodeAgent
      'app.about':             () => alert('CodeAgent IDE v0.1.0\nBuilt for real developers.'),
      'app.settings':          () => { setActiveSettingsTab('general'); toggleSettings(); },
      'app.keyboardShortcuts': () => { setActiveSettingsTab('keyboard'); toggleSettings(); },
      'app.commandPalette':    () => toggleCommandPalette(),
      'app.reload':            () => window.location.reload(),

      // File
      'file.new':              () => {},  // handled by page.tsx
      'file.openFile':         () => {},
      'file.openFolder':       () => {},
      'file.save':             () => { if (activeTabId) saveFileContent(activeTabId); },
      'file.saveAs':           () => {},
      'file.saveAll':          () => {},  // handled by page.tsx
      'file.revertFile':       () => {},
      'file.close':            () => { if (activeTabId) closeTab(activeTabId); },
      'file.closeFolder':      () => {},

      // Edit — delegate to Monaco
      'edit.undo':             () => triggerEditorAction('undo'),
      'edit.redo':             () => triggerEditorAction('redo'),
      'edit.cut':              () => document.execCommand('cut'),
      'edit.copy':             () => document.execCommand('copy'),
      'edit.paste':            () => document.execCommand('paste'),
      'edit.find':             () => triggerEditorAction('actions.find'),
      'edit.replace':          () => triggerEditorAction('editor.action.startFindReplaceAction'),
      'edit.findInFiles':      () => {},
      'edit.selectAll':        () => triggerEditorAction('editor.action.selectAll'),
      'edit.toggleLineComment':  () => triggerEditorAction('editor.action.commentLine'),
      'edit.toggleBlockComment': () => triggerEditorAction('editor.action.blockComment'),

      // Selection — delegate to Monaco
      'selection.selectAll':          () => triggerEditorAction('editor.action.selectAll'),
      'selection.expandSelection':    () => triggerEditorAction('editor.action.smartSelect.expand'),
      'selection.shrinkSelection':    () => triggerEditorAction('editor.action.smartSelect.shrink'),
      'selection.copyLineUp':         () => triggerEditorAction('editor.action.copyLinesUpAction'),
      'selection.copyLineDown':       () => triggerEditorAction('editor.action.copyLinesDownAction'),
      'selection.moveLineUp':         () => triggerEditorAction('editor.action.moveLinesUpAction'),
      'selection.moveLineDown':       () => triggerEditorAction('editor.action.moveLinesDownAction'),
      'selection.addNextOccurrence':  () => triggerEditorAction('editor.action.addSelectionToNextFindMatch'),
      'selection.selectAllOccurrences': () => triggerEditorAction('editor.action.selectHighlights'),

      // View
      'view.commandPalette':  () => toggleCommandPalette(),
      'view.explorer':        () => { if (!useIDEStore.getState().sidebarVisible) toggleSidebar(); },
      'view.toggleSidebar':   () => toggleSidebar(),
      'view.toggleAIPanel':   () => toggleAIPanel(),
      'view.toggleTerminal':  () => {
        if (!bottomPanelVisible) toggleBottomPanel();
        setActiveBottomPanel('terminal');
      },
      'view.toggleProblems':  () => {
        if (!bottomPanelVisible) toggleBottomPanel();
        setActiveBottomPanel('problems');
      },
      'view.toggleOutput':    () => {
        if (!bottomPanelVisible) toggleBottomPanel();
        setActiveBottomPanel('output');
      },
      'view.splitEditor':     () => {},
      'view.settings':        () => toggleSettings(),

      // Go — Monaco actions
      'go.back':              () => triggerEditorAction('workbench.action.navigateBack'),
      'go.forward':           () => triggerEditorAction('workbench.action.navigateForward'),
      'go.quickOpen':         () => window.dispatchEvent(new CustomEvent('ide:openQuickOpen')),
      'go.goToLine':          () => triggerEditorAction('editor.action.gotoLine'),
      'go.goToDefinition':    () => triggerEditorAction('editor.action.revealDefinition'),
      'go.goToReferences':    () => triggerEditorAction('editor.action.goToReferences'),
      'go.goToSymbol':        () => triggerEditorAction('editor.action.quickOutline'),

      // Run
      'run.start':            () => {},
      'run.runWithout':       () => {},
      'run.stop':             () => {},
      'run.restart':          () => {},
      'run.runTask':          () => {},
      'run.buildTask':        () => {},

      // Terminal
      'terminal.new':         () => {
        if (!useIDEStore.getState().bottomPanelVisible) useIDEStore.getState().toggleBottomPanel();
        useIDEStore.getState().setActiveBottomPanel('terminal');
        window.dispatchEvent(new CustomEvent('ide:newTerminal'));
      },
      'terminal.kill':        () => {
        window.dispatchEvent(new CustomEvent('ide:killTerminal'));
      },
      'terminal.killAll':     () => {
        window.dispatchEvent(new CustomEvent('ide:killAllTerminals'));
      },
      'terminal.clear':       () => {
        window.dispatchEvent(new CustomEvent('ide:clearTerminal'));
      },
      'terminal.focus':       () => {
        if (!useIDEStore.getState().bottomPanelVisible) useIDEStore.getState().toggleBottomPanel();
        useIDEStore.getState().setActiveBottomPanel('terminal');
      },
      'terminal.runActiveFile': () => {
        if (!useIDEStore.getState().bottomPanelVisible) useIDEStore.getState().toggleBottomPanel();
        useIDEStore.getState().setActiveBottomPanel('terminal');
      },

      // AI
      'ai.openChat':          () => { setAIMode('ask'); clearAIMessages(); },
      'ai.explainSelection':  () => { setAIMode('ask'); },
      'ai.fixSelection':      () => { setAIMode('edit'); },
      'ai.refactorSelection': () => { setAIMode('edit'); },
      'ai.generateCode':      () => { setAIMode('ask'); },
      'ai.generateTests':     () => { setAIMode('ask'); },
      'ai.agentMode':         () => { setAIMode('agent'); },

      // Help
      'help.docs':            () => window.open('https://github.com/Vamsee295/CodeAgent-IDE', '_blank'),
      'help.keyboardShortcuts': () => { setActiveSettingsTab('keyboard'); toggleSettings(); },
      'help.commandPalette':  () => toggleCommandPalette(),
      'help.reportIssue':     () => window.open('https://github.com/Vamsee295/CodeAgent-IDE/issues', '_blank'),
      'help.about':           () => alert('CodeAgent IDE v0.1.0\nA local-first, model-agnostic AI development environment.'),
    };

    return COMMANDS.map((def) => ({
      ...def,
      action: actionMap[def.id] ?? (() => {}),
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    toggleSettings, toggleCommandPalette, toggleSidebar, toggleBottomPanel,
    toggleAIPanel, setActiveBottomPanel, setAIMode, clearAIMessages,
    setActiveSettingsTab, bottomPanelVisible, closeTab, activeTabId, saveFileContent,
  ]);
}
