import { create } from 'zustand';

export type SidebarPanel = 'explorer' | 'search' | 'git' | 'extensions' | 'ai' | 'none';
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

interface IDEState {
  // Sidebar
  activeSidebarPanel: SidebarPanel;
  sidebarVisible: boolean;

  // Editor
  openTabs: FileTab[];
  activeTabId: string | null;

  // Bottom Panel
  bottomPanelVisible: boolean;
  activeBottomPanel: BottomPanel;
  bottomPanelHeight: number;

  // AI Panel
  aiPanelVisible: boolean;
  aiMode: AIMode;
  aiMessages: ChatMessage[];
  selectedProvider: string | null;
  selectedModel: string | null;

  // Command Palette
  commandPaletteOpen: boolean;

  // Settings
  settingsOpen: boolean;
  activeSettingsTab: SettingsTab;

  // Project
  projectName: string | null;
  projectPath: string | null;
  fileTree: FileNode[];

  // Providers
  providers: AIProvider[];

  // Status
  gitBranch: string;
  cursorLine: number;
  cursorColumn: number;
  encoding: string;
  language: string;

  // Actions
  setSidebarPanel: (panel: SidebarPanel) => void;
  toggleSidebar: () => void;
  openFile: (file: FileTab) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  toggleBottomPanel: () => void;
  setActiveBottomPanel: (panel: BottomPanel) => void;
  setBottomPanelHeight: (height: number) => void;
  toggleAIPanel: () => void;
  setAIMode: (mode: AIMode) => void;
  addAIMessage: (message: ChatMessage) => void;
  clearAIMessages: () => void;
  toggleCommandPalette: () => void;
  toggleSettings: () => void;
  setActiveSettingsTab: (tab: SettingsTab) => void;
  setFileTree: (tree: FileNode[]) => void;
  toggleFolder: (path: string) => void;
  addProvider: (provider: AIProvider) => void;
  removeProvider: (id: string) => void;
  updateProvider: (id: string, updates: Partial<AIProvider>) => void;
  setSelectedProvider: (id: string | null) => void;
  setSelectedModel: (model: string | null) => void;
  updateFileContent: (id: string, content: string) => void;
}

export const useIDEStore = create<IDEState>((set, get) => ({
  // Sidebar
  activeSidebarPanel: 'explorer',
  sidebarVisible: true,

  // Editor
  openTabs: [],
  activeTabId: null,

  // Bottom Panel
  bottomPanelVisible: true,
  activeBottomPanel: 'terminal',
  bottomPanelHeight: 200,

  // AI Panel
  aiPanelVisible: true,
  aiMode: 'ask',
  aiMessages: [],
  selectedProvider: null,
  selectedModel: null,

  // Command Palette
  commandPaletteOpen: false,

  // Settings
  settingsOpen: false,
  activeSettingsTab: 'general',

  // Project
  projectName: null,
  projectPath: null,
  fileTree: [],

  // Providers
  providers: [],

  // Status
  gitBranch: 'main',
  cursorLine: 1,
  cursorColumn: 1,
  encoding: 'UTF-8',
  language: 'TypeScript',

  // Actions
  setSidebarPanel: (panel) =>
    set((state) => ({
      activeSidebarPanel: panel,
      sidebarVisible: state.activeSidebarPanel === panel && state.sidebarVisible ? false : true,
    })),

  toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),

  openFile: (file) =>
    set((state) => {
      const exists = state.openTabs.find((t) => t.id === file.id);
      if (exists) {
        return { activeTabId: file.id };
      }
      return {
        openTabs: [...state.openTabs, file],
        activeTabId: file.id,
        language: file.language,
      };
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

  toggleBottomPanel: () => set((state) => ({ bottomPanelVisible: !state.bottomPanelVisible })),

  setActiveBottomPanel: (panel) => set({ activeBottomPanel: panel, bottomPanelVisible: true }),

  setBottomPanelHeight: (height) => set({ bottomPanelHeight: height }),

  toggleAIPanel: () => set((state) => ({ aiPanelVisible: !state.aiPanelVisible })),

  setAIMode: (mode) => set({ aiMode: mode }),

  addAIMessage: (message) =>
    set((state) => ({ aiMessages: [...state.aiMessages, message] })),

  clearAIMessages: () => set({ aiMessages: [] }),

  toggleCommandPalette: () =>
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),

  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),

  setActiveSettingsTab: (tab) => set({ activeSettingsTab: tab }),

  setFileTree: (tree) => set({ fileTree: tree }),

  toggleFolder: (path) =>
    set((state) => {
      const toggle = (nodes: FileNode[]): FileNode[] =>
        nodes.map((n) => {
          if (n.path === path && n.isDir) {
            return { ...n, isExpanded: !n.isExpanded };
          }
          if (n.children) {
            return { ...n, children: toggle(n.children) };
          }
          return n;
        });
      return { fileTree: toggle(state.fileTree) };
    }),

  addProvider: (provider) =>
    set((state) => ({ providers: [...state.providers, provider] })),

  removeProvider: (id) =>
    set((state) => ({
      providers: state.providers.filter((p) => p.id !== id),
    })),

  updateProvider: (id, updates) =>
    set((state) => ({
      providers: state.providers.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    })),

  setSelectedProvider: (id) => set({ selectedProvider: id }),

  setSelectedModel: (model) => set({ selectedModel: model }),

  updateFileContent: (id, content) =>
    set((state) => ({
      openTabs: state.openTabs.map((t) =>
        t.id === id ? { ...t, content, isUnsaved: true } : t
      ),
    })),
}));
