'use client';

import React, { useState, useRef } from 'react';
import {
  Plus,
  Send,
  Paperclip,
  Square,
  ChevronDown,
  Bot,
  User,
  Copy,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useIDEStore, AIMode, ChatMessage } from '../../stores/ideStore';

const aiModes: { id: AIMode; label: string }[] = [
  { id: 'ask',   label: 'Ask' },
  { id: 'edit',  label: 'Edit' },
  { id: 'plan',  label: 'Plan' },
  { id: 'agent', label: 'Agent' },
];

export default function AIPanel() {
  const aiPanelVisible   = useIDEStore((s) => s.aiPanelVisible);
  const aiPanelWidth     = useIDEStore((s) => s.aiPanelWidth);
  const setAIPanelWidth  = useIDEStore((s) => s.setAIPanelWidth);
  const aiMode           = useIDEStore((s) => s.aiMode);
  const setAIMode        = useIDEStore((s) => s.setAIMode);
  const aiMessages       = useIDEStore((s) => s.aiMessages);
  const addAIMessage     = useIDEStore((s) => s.addAIMessage);
  const clearAIMessages  = useIDEStore((s) => s.clearAIMessages);
  const providers        = useIDEStore((s) => s.providers);
  const selectedProvider = useIDEStore((s) => s.selectedProvider);
  const toggleSettings   = useIDEStore((s) => s.toggleSettings);

  const [input, setInput]           = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isResizing, setIsResizing]  = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = window.innerWidth - moveEvent.clientX;
      if (newWidth >= 260 && newWidth <= window.innerWidth * 0.75) {
        setAIPanelWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  if (!aiPanelVisible) return null;

  const handleSend = () => {
    if (!input.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };
    addAIMessage(userMsg);
    setInput('');
    setIsGenerating(true);

    setTimeout(() => {
      const connected = providers.filter((p) => p.isConnected);
      const responseContent = connected.length === 0
        ? 'No AI provider connected. Go to Settings → AI Providers to add a Gemini, DeepSeek, Kimi, or Ollama API key.'
        : "Ready. I can read your project files, generate code, and apply changes. What would you like me to do?";

      addAIMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseContent,
        timestamp: Date.now(),
        model: connected[0]?.name ?? 'CodeAgent',
      });
      setIsGenerating(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const activeProvider = providers.find((p) => p.id === selectedProvider);

  const openTabs = useIDEStore((s) => s.openTabs);
  const activeTabId = useIDEStore((s) => s.activeTabId);
  const numContextFiles = openTabs.length;

  return (
    <div className="ide-ai-panel" style={{ width: `${aiPanelWidth}px` }}>
      {/* Resize handle */}
      <div
        className={`ai-panel-resizer ${isResizing ? 'resizing' : ''}`}
        onMouseDown={startResizing}
        title="Drag to resize"
      />

      {/* Header */}
      <div className="ai-panel-header">
        {/* Top row: title + actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 34, paddingLeft: 2 }}>
          <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.9px', color: 'var(--text-muted)' }}>
            AI Assistant
          </span>
          <div style={{ display: 'flex', gap: 2 }}>
            <button className="icon-btn" onClick={clearAIMessages} title="Clear (Ctrl+L)">
              <Trash2 size={13} />
            </button>
            <button className="icon-btn" title="New Chat">
              <Plus size={13} />
            </button>
          </div>
        </div>

        {/* Mode tabs — IDE style */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 0 }}>
          {aiModes.map((mode) => (
            <button
              key={mode.id}
              className={`ai-mode-tab ${aiMode === mode.id ? 'active' : ''}`}
              onClick={() => setAIMode(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Context strip */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '5px 2px',
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          <button
            onClick={toggleSettings}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 6px',
              background: 'var(--bg-hover)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-muted)',
              fontSize: 11,
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
            }}
          >
            <Bot size={11} />
            <span>{activeProvider ? activeProvider.name : 'Select Model'}</span>
            <ChevronDown size={10} />
          </button>
          <span style={{ fontSize: 10, color: 'var(--text-disabled)', paddingRight: 2 }}>
            Context: {numContextFiles} file{numContextFiles !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Chat body */}
      <div className="ai-panel-body">
        {aiMessages.length === 0 ? (
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start',
            padding: '20px 14px',
            gap: 4,
          }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
              No conversation yet
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {providers.some((p) => p.isConnected)
                ? `Ask CodeAgent about your workspace.\nUse @ to reference specific files.`
                : 'Add an API key in Settings to start.'}
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {aiMessages.map((msg, idx) => (
              <div
                key={msg.id}
                style={{
                  padding: '10px 12px',
                  borderBottom: idx < aiMessages.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                }}
              >
                {/* Author row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                  <div style={{
                    width: 18,
                    height: 18,
                    borderRadius: 'var(--radius-sm)',
                    background: msg.role === 'user' ? 'var(--bg-active)' : 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    {msg.role === 'user'
                      ? <User size={10} color="var(--text-muted)" />
                      : <Bot size={10} color="white" />
                    }
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {msg.role === 'user' ? 'You' : msg.model ?? 'AI'}
                  </span>
                </div>

                {/* Content */}
                <div style={{
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  paddingLeft: 24,
                }}>
                  {msg.content}
                </div>

                {/* Actions for AI messages */}
                {msg.role === 'assistant' && (
                  <div style={{ display: 'flex', gap: 4, marginTop: 8, paddingLeft: 24 }}>
                    <button className="icon-btn" title="Copy" style={{ width: 22, height: 22 }}>
                      <Copy size={11} />
                    </button>
                    <button className="icon-btn" title="Regenerate" style={{ width: 22, height: 22 }}>
                      <RefreshCw size={11} />
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Generating indicator */}
            {isGenerating && (
              <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Bot size={10} color="white" />
                  </div>
                  {aiMode === 'agent' ? (
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Agent • Working
                    </span>
                  ) : (
                    <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                      {[0, 0.2, 0.4].map((delay) => (
                        <span key={delay} style={{
                          width: 4, height: 4, borderRadius: '50%',
                          background: 'var(--text-muted)',
                          animation: `pulse 1s infinite ${delay}s`,
                        }} />
                      ))}
                    </div>
                  )}
                </div>
                {aiMode === 'agent' && (
                  <div style={{
                    paddingLeft: 26,
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ color: 'var(--success)' }}>✓</span> <span>Read context</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ color: 'var(--success)' }}>✓</span> <span>Analyze request</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="spinner" style={{ width: 10, height: 10, border: '1px solid var(--text-muted)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> <span>Generating changes...</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="ai-panel-input">
        <div className="ai-input-box">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              aiMode === 'agent' ? 'Describe a task...' :
              aiMode === 'edit'  ? 'Describe the edit...' :
              aiMode === 'plan'  ? 'Describe what to plan...' :
              'Ask anything, @ to reference files...'
            }
            rows={1}
          />
          <div className="ai-input-toolbar">
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <button className="icon-btn" title="Attach file" style={{ width: 22, height: 22 }}>
                <Paperclip size={12} />
              </button>
              <button
                className="icon-btn"
                onClick={toggleSettings}
                title="Select model"
                style={{ width: 'auto', height: 22, padding: '0 6px', fontSize: 10, color: 'var(--text-disabled)' }}
              >
                {activeProvider ? activeProvider.name : 'No model'} <ChevronDown size={9} style={{ marginLeft: 2 }} />
              </button>
            </div>

            {isGenerating ? (
              <button
                className="icon-btn"
                onClick={() => setIsGenerating(false)}
                title="Stop"
                style={{ width: 24, height: 24, background: 'var(--error)', borderRadius: 'var(--radius-sm)', color: 'white' }}
              >
                <Square size={10} />
              </button>
            ) : (
              <button
                className="icon-btn"
                onClick={handleSend}
                title="Send (Enter)"
                style={{
                  width: 24, height: 24,
                  background: input.trim() ? 'var(--accent)' : 'var(--bg-active)',
                  borderRadius: 'var(--radius-sm)',
                  color: input.trim() ? 'white' : 'var(--text-disabled)',
                }}
              >
                <Send size={11} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
