import { create } from 'zustand';
import { API_BASE_URL } from '../core/config';

export type SidebarPanel = 'explorer' | 'search' | 'git' | 'debug' | 'extensions' | 'ai' | 'none';
export type BottomPanel = 'terminal' | 'problems' | 'output' | 'debug';
export type AIMode = 'ask' | 'edit' | 'plan' | 'agent';
export type SettingsTab = 'general' | 'appearance' | 'editor' | 'ai-providers' | 'ai-models' | 'ai-behavior' | 'terminal' | 'git' | 'keyboard' | 'about';

export interface FileTab {
  id: string;
  name: string;
  path: string;
  language: string;
  content: string;
  isUnsaved: boolean;
}

export interface FileNode {
  name: string;
  path: string;
  isDir: boolean;
  children?: FileNode[];
  isExpanded?: boolean;
}

export interface AIProvider {
  id: string;
  name: string;
  type: 'gemini' | 'deepseek' | 'kimi' | 'ollama' | 'openai-compatible';
  apiKey: string;
  baseUrl?: string;
  model: string;
  isConnected: boolean;
  isEnabled: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  model?: string;
}

export interface RecentProject {
  name: string;
  path: string;
  lastOpened: number;
}

interface IDEState {
  // Sidebar
  activeSidebarPanel: SidebarPanel;
  sidebarVisible: boolean;
  sidebarWidth: number;

  // Editor
  openTabs: FileTab[];
  activeTabId: string | null;

  // Bottom Panel
  bottomPanelVisible: boolean;
  activeBottomPanel: BottomPanel;
  bottomPanelHeight: number;

  // AI Panel
  aiPanelVisible: boolean;
  aiPanelWidth: number;
  aiMode: AIMode;
  aiMessages: ChatMessage[];
  selectedProvider: string | null;
  selectedModel: string | null;

  // Command Palette
  commandPaletteOpen: boolean;

  // Settings
  settingsOpen: boolean;
  activeSettingsTab: SettingsTab;

  // Workspace
  workspaceRoot: string | null;
  workspaceName: string | null;
  workspaceLoading: boolean;
  workspaceError: string | null;
  detectedProjectTypes: string[];
  gitDetected: boolean;
  fileTree: FileNode[];
  selectedNodePath: string | null;
  recentProjects: RecentProject[];

  // AI Context (kept for compat)
  projectName: string | null;
  projectPath: string | null;

  // Providers
  providers: AIProvider[];

  // Status
  gitBranch: string;
  cursorLine: number;
  cursorColumn: number;
  encoding: string;
  language: string;

  // ── Actions ──────────────────────────────────────────────────────────────

  // Layout
  setSidebarPanel: (panel: SidebarPanel) => void;
  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  toggleBottomPanel: () => void;
  setActiveBottomPanel: (panel: BottomPanel) => void;
  setBottomPanelHeight: (height: number) => void;
  toggleAIPanel: () => void;
  setAIPanelWidth: (width: number) => void;
  toggleCommandPalette: () => void;
  toggleSettings: () => void;
  setActiveSettingsTab: (tab: SettingsTab) => void;

  // Editor
  openFile: (file: FileTab) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateFileContent: (id: string, content: string) => void;

  // AI
  setAIMode: (mode: AIMode) => void;
  addAIMessage: (message: ChatMessage) => void;
  clearAIMessages: () => void;
  addProvider: (provider: AIProvider) => void;
  removeProvider: (id: string) => void;
  updateProvider: (id: string, updates: Partial<AIProvider>) => void;
  setSelectedProvider: (id: string | null) => void;
  setSelectedModel: (model: string | null) => void;

  // Workspace
  openWorkspace: (path: string) => Promise<void>;
  closeWorkspace: () => Promise<void>;
  loadWorkspaceFromBackend: () => Promise<void>;
  fetchRecentProjects: () => Promise<void>;
  removeRecentProject: (path: string) => Promise<void>;
  
  // File ops
  setFileTree: (tree: FileNode[]) => void;
  toggleFolder: (path: string) => void;
  setSelectedNodePath: (path: string | null) => void;
  fetchFileTree: () => Promise<void>;
  fetchFileContent: (file: FileTab) => Promise<void>;
  saveFileContent: (id: string) => Promise<void>;
  createNode: (path: string, isDir: boolean) => Promise<void>;
  deleteNode: (path: string) => Promise<void>;
  renameNode: (path: string, newPath: string) => Promise<void>;
}

export const useIDEStore = create<IDEState>((set, get) => ({
  // Sidebar
  activeSidebarPanel: 'explorer',
  sidebarVisible: true,
  sidebarWidth: 240,

  // Editor
  openTabs: [],
  activeTabId: null,

  // Bottom Panel
  bottomPanelVisible: true,
  activeBottomPanel: 'terminal',
  bottomPanelHeight: 200,

  // AI Panel
  aiPanelVisible: true,
  aiPanelWidth: 380,
  aiMode: 'ask',
  aiMessages: [],
  selectedProvider: null,
  selectedModel: null,

  // Command Palette
  commandPaletteOpen: false,

  // Settings
  settingsOpen: false,
  activeSettingsTab: 'general',

  // Workspace
  workspaceRoot: null,
  workspaceName: null,
  workspaceLoading: false,
  workspaceError: null,
  detectedProjectTypes: [],
  gitDetected: false,
  fileTree: [],
  selectedNodePath: null,
  recentProjects: [],

  // AI context aliases (kept for compat)
  projectName: null,
  projectPath: null,

  // Providers
  providers: [],

  // Status
  gitBranch: 'main',
  cursorLine: 1,
  cursorColumn: 1,
  encoding: 'UTF-8',
  language: 'TypeScript',

  // ── Layout ────────────────────────────────────────────────────────────────

  setSidebarPanel: (panel) =>
    set((state) => ({
      activeSidebarPanel: panel,
      sidebarVisible: state.activeSidebarPanel === panel && state.sidebarVisible ? false : true,
    })),

  toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  toggleBottomPanel: () => set((state) => ({ bottomPanelVisible: !state.bottomPanelVisible })),
  setActiveBottomPanel: (panel) => set({ activeBottomPanel: panel, bottomPanelVisible: true }),
  setBottomPanelHeight: (height) => set({ bottomPanelHeight: height }),
  toggleAIPanel: () => set((state) => ({ aiPanelVisible: !state.aiPanelVisible })),
  setAIPanelWidth: (width) => set({ aiPanelWidth: width }),
  toggleCommandPalette: () => set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
  setActiveSettingsTab: (tab) => set({ activeSettingsTab: tab }),

  // ── Editor ────────────────────────────────────────────────────────────────

  openFile: (file) =>
    set((state) => {
      const exists = state.openTabs.find((t) => t.id === file.id);
      if (exists) return { activeTabId: file.id };
      return { openTabs: [...state.openTabs, file], activeTabId: file.id, language: file.language };
    }),

  closeTab: (id) =>
    set((state) => {
      const tabs = state.openTabs.filter((t) => t.id !== id);
      let activeTabId = state.activeTabId;
      if (activeTabId === id) {
        const idx = state.openTabs.findIndex((t) => t.id === id);
        activeTabId = tabs[Math.min(idx, tabs.length - 1)]?.id ?? null;
      }
      return { openTabs: tabs, activeTabId };
    }),

  setActiveTab: (id) => set({ activeTabId: id }),

  updateFileContent: (id, content) =>
    set((state) => ({
      openTabs: state.openTabs.map((t) =>
        t.id === id ? { ...t, content, isUnsaved: true } : t
      ),
    })),

  // ── AI ────────────────────────────────────────────────────────────────────

  setAIMode: (mode) => set({ aiMode: mode }),
  addAIMessage: (message) => set((state) => ({ aiMessages: [...state.aiMessages, message] })),
  clearAIMessages: () => set({ aiMessages: [] }),
  addProvider: (provider) => set((state) => ({ providers: [...state.providers, provider] })),
  removeProvider: (id) => set((state) => ({ providers: state.providers.filter((p) => p.id !== id) })),
  updateProvider: (id, updates) =>
    set((state) => ({
      providers: state.providers.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  setSelectedProvider: (id) => set({ selectedProvider: id }),
  setSelectedModel: (model) => set({ selectedModel: model }),

  // ── Workspace ─────────────────────────────────────────────────────────────

  openWorkspace: async (path: string) => {
    set({ workspaceLoading: true, workspaceError: null });
    try {
      const res = await fetch(`${API_BASE_URL}/api/workspace/open`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
      });
      if (!res.ok) {
        const err = await res.json();
        set({ workspaceLoading: false, workspaceError: err.detail || 'Failed to open workspace' });
        return;
      }
      const data = await res.json();
      set({
        workspaceRoot: data.root,
        workspaceName: data.name,
        detectedProjectTypes: data.detected_types || [],
        gitDetected: data.git_detected || false,
        projectName: data.name,
        projectPath: data.root,
        // Clear old editor state when switching workspaces
        openTabs: [],
        activeTabId: null,
        fileTree: [],
        workspaceLoading: false,
        workspaceError: null,
      });
      // Fetch the file tree for the new workspace
      await get().fetchFileTree();
      // Persist to localStorage for quick restore
      try {
        localStorage.setItem('codeagent.lastWorkspace', path);
      } catch {}
    } catch (e) {
      set({ workspaceLoading: false, workspaceError: 'Cannot connect to backend' });
    }
  },

  closeWorkspace: async () => {
    try {
      await fetch(`${API_BASE_URL}/api/workspace/close`, { method: 'POST' });
    } catch {}
    set({
      workspaceRoot: null,
      workspaceName: null,
      detectedProjectTypes: [],
      gitDetected: false,
      projectName: null,
      projectPath: null,
      openTabs: [],
      activeTabId: null,
      fileTree: [],
    });
    try { localStorage.removeItem('codeagent.lastWorkspace'); } catch {}
  },

  loadWorkspaceFromBackend: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/workspace`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.is_open) {
        set({
          workspaceRoot: data.root,
          workspaceName: data.name,
          detectedProjectTypes: data.detected_types || [],
          gitDetected: data.git_detected || false,
          projectName: data.name,
          projectPath: data.root,
        });
        await get().fetchFileTree();
      }
    } catch {}
  },

  fetchRecentProjects: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/workspace/recent`);
      if (res.ok) {
        const data = await res.json();
        set({ recentProjects: data.recent || [] });
      }
    } catch {}
  },

  removeRecentProject: async (path: string) => {
    try {
      await fetch(`${API_BASE_URL}/api/workspace/recent`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
      });
      await get().fetchRecentProjects();
    } catch {}
  },

  // ── File ops ──────────────────────────────────────────────────────────────

  setFileTree: (tree) => set({ fileTree: tree }),

  toggleFolder: (path) =>
    set((state) => {
      const toggle = (nodes: FileNode[]): FileNode[] =>
        nodes.map((n) => {
          if (n.path === path && n.isDir) return { ...n, isExpanded: !n.isExpanded };
          if (n.children) return { ...n, children: toggle(n.children) };
          return n;
        });
      return { fileTree: toggle(state.fileTree) };
    }),

  setSelectedNodePath: (path) => set({ selectedNodePath: path }),

  fetchFileTree: async () => {
    // Use the workspace tree endpoint if workspace is open, otherwise fall back
    const state = get();
    const url = state.workspaceRoot
      ? `${API_BASE_URL}/api/workspace/tree`
      : `${API_BASE_URL}/api/files/tree`;
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        // /api/workspace/tree returns { root, name, tree: [...] }
        // /api/files/tree returns [...] directly
        const tree = Array.isArray(data) ? data : data.tree;
        set({ fileTree: tree || [] });
      }
    } catch (e) {
      console.error('Failed to fetch file tree', e);
    }
  },

  fetchFileContent: async (file) => {
    set((state) => {
      const exists = state.openTabs.find((t) => t.id === file.id);
      if (exists) return { activeTabId: file.id };
      return { openTabs: [...state.openTabs, file], activeTabId: file.id, language: file.language };
    });
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/files/content?path=${encodeURIComponent(file.path)}`
      );
      if (res.ok) {
        const data = await res.json();
        set((state) => ({
          openTabs: state.openTabs.map((t) =>
            t.id === file.id ? { ...t, content: data.content, isUnsaved: false } : t
          ),
        }));
      }
    } catch (e) {
      console.error('Failed to fetch file content', e);
    }
  },

  saveFileContent: async (id) => {
    const tab = get().openTabs.find((t) => t.id === id);
    if (!tab) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/files/content?path=${encodeURIComponent(tab.path)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: tab.content }),
        }
      );
      if (res.ok) {
        set((state) => ({
          openTabs: state.openTabs.map((t) => (t.id === id ? { ...t, isUnsaved: false } : t)),
        }));
      }
    } catch (e) {
      console.error('Failed to save file', e);
    }
  },

  createNode: async (path: string, isDir: boolean) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/files/create?path=${encodeURIComponent(path)}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isDir }) }
      );
      if (res.ok) get().fetchFileTree();
    } catch (e) {
      console.error('Failed to create node', e);
    }
  },

  deleteNode: async (path: string) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/files/delete?path=${encodeURIComponent(path)}`,
        { method: 'DELETE' }
      );
      if (res.ok) get().fetchFileTree();
    } catch (e) {
      console.error('Failed to delete node', e);
    }
  },

  renameNode: async (path: string, newPath: string) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/files/rename?path=${encodeURIComponent(path)}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ newPath }) }
      );
      if (res.ok) get().fetchFileTree();
    } catch (e) {
      console.error('Failed to rename node', e);
    }
  },
}));
