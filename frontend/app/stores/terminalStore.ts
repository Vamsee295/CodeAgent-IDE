/**
 * Terminal Store
 * Zustand store for terminal session metadata.
 * Actual terminal I/O goes directly into xterm instances — NOT React state.
 */
import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export interface TerminalTab {
  id: string;
  title: string;
  cwd: string;
  alive: boolean;
}

interface TerminalState {
  tabs: TerminalTab[];
  activeTabId: string | null;

  // Actions
  createTab: (cwd?: string) => string;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  markDead: (id: string) => void;
  updateTitle: (id: string, title: string) => void;
}

export const useTerminalStore = create<TerminalState>((set, get) => ({
  tabs: [],
  activeTabId: null,

  createTab: (cwd = 'C:\\') => {
    const id = uuidv4();
    const newTab: TerminalTab = {
      id,
      title: 'PowerShell',
      cwd,
      alive: true,
    };
    set((s) => ({
      tabs: [...s.tabs, newTab],
      activeTabId: id,
    }));
    return id;
  },

  closeTab: (id) => {
    set((s) => {
      const tabs = s.tabs.filter((t) => t.id !== id);
      let activeTabId = s.activeTabId;
      if (activeTabId === id) {
        // Activate adjacent tab
        const idx = s.tabs.findIndex((t) => t.id === id);
        activeTabId = tabs[Math.max(0, idx - 1)]?.id ?? null;
      }
      return { tabs, activeTabId };
    });
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  markDead: (id) =>
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, alive: false } : t)),
    })),

  updateTitle: (id, title) =>
    set((s) => ({
      tabs: s.tabs.map((t) => (t.id === id ? { ...t, title } : t)),
    })),
}));
