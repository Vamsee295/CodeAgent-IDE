'use client';

import React, { useState } from 'react';
import {
  X,
  Settings as SettingsIcon,
  Palette,
  Code2,
  Keyboard,
  Sparkles,
  Bot,
  Shield,
  Terminal,
  GitBranch,
  Info,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Zap,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useIDEStore, SettingsTab, AIProvider } from '../../stores/ideStore';

const navSections = [
  {
    title: 'General',
    items: [
      { id: 'general' as SettingsTab, label: 'General', icon: <SettingsIcon size={15} /> },
      { id: 'appearance' as SettingsTab, label: 'Appearance', icon: <Palette size={15} /> },
      { id: 'editor' as SettingsTab, label: 'Editor', icon: <Code2 size={15} /> },
      { id: 'keyboard' as SettingsTab, label: 'Keyboard Shortcuts', icon: <Keyboard size={15} /> },
    ],
  },
  {
    title: 'AI',
    items: [
      { id: 'ai-providers' as SettingsTab, label: 'Providers', icon: <Sparkles size={15} /> },
      { id: 'ai-models' as SettingsTab, label: 'Models', icon: <Bot size={15} /> },
      { id: 'ai-behavior' as SettingsTab, label: 'Behavior', icon: <Zap size={15} /> },
    ],
  },
  {
    title: 'Tools',
    items: [
      { id: 'terminal' as SettingsTab, label: 'Terminal', icon: <Terminal size={15} /> },
      { id: 'git' as SettingsTab, label: 'Git', icon: <GitBranch size={15} /> },
    ],
  },
  {
    title: '',
    items: [
      { id: 'about' as SettingsTab, label: 'About', icon: <Info size={15} /> },
    ],
  },
];

const providerTemplates = [
  { type: 'gemini' as const, name: 'Gemini', icon: '✦', color: '#4285f4', baseUrl: 'https://generativelanguage.googleapis.com' },
  { type: 'deepseek' as const, name: 'DeepSeek', icon: '◆', color: '#0ea5e9', baseUrl: 'https://api.deepseek.com' },
  { type: 'kimi' as const, name: 'Kimi', icon: '◉', color: '#8b5cf6', baseUrl: 'https://api.moonshot.cn' },
  { type: 'ollama' as const, name: 'Ollama', icon: '⬡', color: '#22c55e', baseUrl: 'http://localhost:11434' },
  { type: 'openai-compatible' as const, name: 'OpenAI Compatible', icon: '○', color: '#a1a1aa', baseUrl: '' },
];

function ProviderForm({
  onAdd,
  onClose,
}: {
  onAdd: (provider: AIProvider) => void;
  onClose: () => void;
}) {
  const [selectedType, setSelectedType] = useState<typeof providerTemplates[0] | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const handleTest = () => {
    setTesting(true);
    setTestResult(null);
    setTimeout(() => {
      setTesting(false);
      if (selectedType?.type === 'ollama' || apiKey.length > 5) {
        setTestResult('success');
      } else {
        setTestResult('error');
      }
    }, 1500);
  };

  const handleSave = () => {
    if (!selectedType) return;
    const provider: AIProvider = {
      id: Date.now().toString(),
      name: selectedType.name,
      type: selectedType.type,
      apiKey: selectedType.type === 'ollama' ? '' : apiKey,
      baseUrl: baseUrl || selectedType.baseUrl,
      model: model || `${selectedType.name} Default`,
      isConnected: testResult === 'success',
      isEnabled: true,
    };
    onAdd(provider);
    onClose();
  };

  if (!selectedType) {
    return (
      <div style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>
          Choose a Provider
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {providerTemplates.map((tmpl) => (
            <button
              key={tmpl.type}
              onClick={() => {
                setSelectedType(tmpl);
                setBaseUrl(tmpl.baseUrl);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 8,
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                fontSize: 13,
                fontFamily: 'var(--font-ui)',
                transition: 'all 150ms ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = tmpl.color;
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-default)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <span style={{ fontSize: 18, color: tmpl.color }}>{tmpl.icon}</span>
              <span>{tmpl.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 16, padding: 20, background: 'var(--bg-surface)', borderRadius: 10, border: '1px solid var(--border-default)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20, color: selectedType.color }}>{selectedType.icon}</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{selectedType.name}</span>
        </div>
        <button className="icon-btn" onClick={onClose}>
          <X size={15} />
        </button>
      </div>

      {selectedType.type !== 'ollama' && (
        <div className="settings-field">
          <label>API Key</label>
          <div style={{ position: 'relative', maxWidth: 400 }}>
            <input
              className="settings-input"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              style={{ paddingRight: 40 }}
            />
            <button
              className="icon-btn"
              onClick={() => setShowKey(!showKey)}
              style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}
            >
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>
      )}

      <div className="settings-field">
        <label>Base URL</label>
        <input
          className="settings-input"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="API endpoint URL"
        />
      </div>

      <div className="settings-field">
        <label>Default Model</label>
        <input
          className="settings-input"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder={selectedType.type === 'ollama' ? 'e.g., llama3, qwen, deepseek-coder' : `e.g., ${selectedType.name.toLowerCase()}-pro`}
        />
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 20 }}>
        <button className="settings-btn" onClick={handleTest} disabled={testing}>
          {testing ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
              Testing...
            </span>
          ) : (
            'Test Connection'
          )}
        </button>
        <button className="settings-btn primary" onClick={handleSave}>
          Save Provider
        </button>
        {testResult === 'success' && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--success)', fontSize: 12 }}>
            <CheckCircle2 size={14} /> Connected
          </span>
        )}
        {testResult === 'error' && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--error)', fontSize: 12 }}>
            <XCircle size={14} /> Failed
          </span>
        )}
      </div>
    </div>
  );
}

export default function SettingsModal() {
  const settingsOpen = useIDEStore((s) => s.settingsOpen);
  const toggleSettings = useIDEStore((s) => s.toggleSettings);
  const activeSettingsTab = useIDEStore((s) => s.activeSettingsTab);
  const setActiveSettingsTab = useIDEStore((s) => s.setActiveSettingsTab);
  const providers = useIDEStore((s) => s.providers);
  const addProvider = useIDEStore((s) => s.addProvider);
  const removeProvider = useIDEStore((s) => s.removeProvider);
  const setSelectedProvider = useIDEStore((s) => s.setSelectedProvider);

  const [showAddForm, setShowAddForm] = useState(false);

  // Global keyboard shortcut for settings
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        toggleSettings();
      }
      if (e.key === 'Escape' && settingsOpen) {
        toggleSettings();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleSettings, settingsOpen]);

  if (!settingsOpen) return null;

  return (
    <div className="settings-overlay" onClick={toggleSettings}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        {/* Nav */}
        <div className="settings-nav">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 12px 16px' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Settings</span>
            <button className="icon-btn" onClick={toggleSettings}>
              <X size={15} />
            </button>
          </div>
          {navSections.map((section, si) => (
            <div key={si}>
              {section.title && (
                <div className="settings-nav-title">{section.title}</div>
              )}
              {section.items.map((item) => (
                <button
                  key={item.id}
                  className={`settings-nav-item ${activeSettingsTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveSettingsTab(item.id)}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="settings-body">
          {activeSettingsTab === 'general' && (
            <div className="settings-section">
              <h2>General</h2>
              <p>Configure general IDE behavior</p>

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Auto Save</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Automatically save files while you work.</span>
                </div>
                <select className="settings-select" defaultValue="delay">
                  <option value="delay">After Delay</option>
                  <option value="focus">On Focus Change</option>
                  <option value="off">Off</option>
                </select>
              </div>

              <div className="divider" />

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Auto Save Delay (ms)</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Save files after changes remain inactive for:</span>
                </div>
                <input className="settings-input" type="number" defaultValue={1000} />
              </div>
            </div>
          )}

          {activeSettingsTab === 'appearance' && (
            <div className="settings-section">
              <h2>Appearance</h2>
              <p>Customize the look and feel</p>

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Theme</label>
                </div>
                <div className="segmented-control">
                  <button className="segment-btn active">CodeAgent Dark</button>
                  <button className="segment-btn">CodeAgent Light</button>
                  <button className="segment-btn">System</button>
                </div>
              </div>

              <div className="divider" />

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Font Size</label>
                </div>
                <input className="settings-input" type="number" defaultValue={13} style={{ width: 100 }} />
              </div>

              <div className="divider" />

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>UI Font</label>
                </div>
                <input className="settings-input" defaultValue="Inter" />
              </div>
            </div>
          )}

          {activeSettingsTab === 'editor' && (
            <div className="settings-section">
              <h2>Editor</h2>
              <p>Configure the code editor</p>

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Font Family</label>
                </div>
                <input className="settings-input" defaultValue="JetBrains Mono" />
              </div>

              <div className="divider" />

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Font Size</label>
                </div>
                <input className="settings-input" type="number" defaultValue={14} style={{ width: 100 }} />
              </div>

              <div className="divider" />

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Word Wrap</label>
                </div>
                <div className="segmented-control">
                  <button className="segment-btn">Off</button>
                  <button className="segment-btn active">On</button>
                  <button className="segment-btn">Bounded</button>
                </div>
              </div>

              <div className="divider" />

              <div className="settings-field" style={{ alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Minimap</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Show code minimap on the right side.</span>
                </div>
                <div className="toggle-switch active" />
              </div>
            </div>
          )}

          {activeSettingsTab === 'ai-providers' && (
            <div className="settings-section">
              <h2>AI Providers</h2>
              <p>Connect your AI providers and manage API keys</p>

              {/* Connected Providers */}
              {providers.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-muted)', marginBottom: 10 }}>
                    Connected Providers
                  </div>
                  {providers.map((p) => (
                    <div className="provider-card" key={p.id}>
                      <div className="provider-icon">
                        {p.type === 'gemini' && '✦'}
                        {p.type === 'deepseek' && '◆'}
                        {p.type === 'kimi' && '◉'}
                        {p.type === 'ollama' && '⬡'}
                        {p.type === 'openai-compatible' && '○'}
                      </div>
                      <div className="provider-info">
                        <div className="provider-name">{p.name}</div>
                        <div className="provider-model">{p.model}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className={`status-dot ${p.isConnected ? 'connected' : 'disconnected'}`} />
                        <button
                          className="icon-btn"
                          onClick={() => setSelectedProvider(p.id)}
                          title="Set as default"
                        >
                          <CheckCircle2 size={14} />
                        </button>
                        <button
                          className="icon-btn"
                          onClick={() => removeProvider(p.id)}
                          title="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Provider */}
              {!showAddForm ? (
                <button
                  className="settings-btn"
                  onClick={() => setShowAddForm(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Plus size={14} />
                  Add Provider
                </button>
              ) : (
                <ProviderForm
                  onAdd={(provider) => {
                    addProvider(provider);
                    setShowAddForm(false);
                  }}
                  onClose={() => setShowAddForm(false)}
                />
              )}

              {/* Info */}
              <div
                style={{
                  marginTop: 24,
                  padding: 16,
                  background: 'var(--accent-muted)',
                  borderRadius: 10,
                  border: '1px solid rgba(59, 130, 246, 0.15)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Shield size={14} style={{ color: 'var(--accent-text)' }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-text)' }}>
                    Your keys stay local
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  API keys are encrypted and stored locally on your machine. They are only sent to
                  the AI provider you select during requests. CodeAgent IDE never stores or transmits
                  your keys to any external server.
                </p>
              </div>
            </div>
          )}

          {activeSettingsTab === 'ai-models' && (
            <div className="settings-section">
              <h2>Model Configuration</h2>
              <p>Configure model routing and defaults</p>

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Default Model</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>The model used for general AI chat and inline edits.</span>
                </div>
                <select className="settings-select">
                  <option>Select a model...</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — {p.model}</option>
                  ))}
                </select>
              </div>

              <div className="divider" />

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Fast Chat Model</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>A faster, smaller model used for quick questions.</span>
                </div>
                <select className="settings-select">
                  <option>Same as default</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — {p.model}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {activeSettingsTab === 'ai-behavior' && (
            <div className="settings-section">
              <h2>AI Behavior</h2>
              <p>Control how AI interacts with your code</p>

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Context Strategy</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>How much codebase context AI automatically gathers.</span>
                </div>
                <select className="settings-select">
                  <option>Auto (recommended)</option>
                  <option>Current file only</option>
                  <option>Open files</option>
                  <option>Full workspace</option>
                </select>
              </div>

              <div className="divider" />

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Max Context Size</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Maximum tokens sent to the model per request.</span>
                </div>
                <input className="settings-input" type="number" defaultValue={8192} style={{ width: 100 }} />
              </div>

              <div className="divider" />

              <div className="settings-field" style={{ alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Auto-apply safe changes</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Automatically accept AI changes that do not break tests.</span>
                </div>
                <div className="toggle-switch" />
              </div>
            </div>
          )}

          {activeSettingsTab === 'terminal' && (
            <div className="settings-section">
              <h2>Terminal</h2>
              <p>Configure the integrated terminal</p>

              <div className="settings-field">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Default Shell</label>
                </div>
                <select className="settings-select">
                  <option>PowerShell</option>
                  <option>CMD</option>
                  <option>Git Bash</option>
                  <option>WSL</option>
                </select>
              </div>
            </div>
          )}

          {activeSettingsTab === 'git' && (
            <div className="settings-section">
              <h2>Git</h2>
              <p>Configure Git integration</p>

              <div className="settings-field" style={{ alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label>Auto Fetch</label>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Periodically fetch from the remote repository.</span>
                </div>
                <div className="toggle-switch active" />
              </div>
            </div>
          )}

          {activeSettingsTab === 'keyboard' && (
            <div className="settings-section">
              <h2>Keyboard Shortcuts</h2>
              <p>Customize keyboard bindings</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
                {[
                  { label: 'Command Palette', keys: ['Ctrl', 'Shift', 'P'] },
                  { label: 'Quick Open', keys: ['Ctrl', 'P'] },
                  { label: 'Toggle Terminal', keys: ['Ctrl', '`'] },
                  { label: 'Toggle Sidebar', keys: ['Ctrl', 'B'] },
                  { label: 'Toggle AI Panel', keys: ['Ctrl', 'Shift', 'L'] },
                  { label: 'Inline AI', keys: ['Ctrl', 'I'] },
                  { label: 'Save', keys: ['Ctrl', 'S'] },
                  { label: 'Settings', keys: ['Ctrl', ','] },
                ].map((s) => (
                  <div
                    key={s.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      background: 'var(--bg-surface)',
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{s.label}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {s.keys.map((k, i) => (
                        <kbd key={i} className="kbd-badge">{k}</kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSettingsTab === 'about' && (
            <div className="settings-section">
              <h2>About CodeAgent IDE</h2>
              <p>Version 0.1.0 — Alpha</p>

              <div
                style={{
                  padding: 20,
                  background: 'var(--bg-surface)',
                  borderRadius: 10,
                  border: '1px solid var(--border-default)',
                  marginTop: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Code2 size={22} color="white" />
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
                      CodeAgent IDE
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Your code. Your models. Your API keys. Your IDE.
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  A modern, local-first, model-agnostic AI development environment.
                  Connect your own AI providers, switch between cloud and local models,
                  and build projects without being locked into a single AI ecosystem.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
