'use client';

import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Plus,
  History,
  MoreHorizontal,
  Send,
  Paperclip,
  Square,
  ChevronDown,
  Bot,
  User,
  Copy,
  RefreshCw,
  MessageSquare,
  Pencil,
  ListChecks,
  Wand2,
} from 'lucide-react';
import { useIDEStore, AIMode, ChatMessage } from '../../stores/ideStore';

const aiModes: { id: AIMode; label: string; icon: React.ReactNode }[] = [
  { id: 'ask', label: 'Ask', icon: <MessageSquare size={14} /> },
  { id: 'edit', label: 'Edit', icon: <Pencil size={14} /> },
  { id: 'plan', label: 'Plan', icon: <ListChecks size={14} /> },
  { id: 'agent', label: 'Agent', icon: <Wand2 size={14} /> },
];

export default function AIPanel() {
  const aiPanelVisible = useIDEStore((s) => s.aiPanelVisible);
  const aiMode = useIDEStore((s) => s.aiMode);
  const setAIMode = useIDEStore((s) => s.setAIMode);
  const aiMessages = useIDEStore((s) => s.aiMessages);
  const addAIMessage = useIDEStore((s) => s.addAIMessage);
  const clearAIMessages = useIDEStore((s) => s.clearAIMessages);
  const providers = useIDEStore((s) => s.providers);
  const selectedProvider = useIDEStore((s) => s.selectedProvider);
  const toggleSettings = useIDEStore((s) => s.toggleSettings);

  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  if (!aiPanelVisible) return null;

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };
    addAIMessage(userMsg);
    setInput('');

    // Simulate AI response
    setIsGenerating(true);
    setTimeout(() => {
      const connectedProviders = providers.filter((p) => p.isConnected);
      let responseContent: string;

      if (connectedProviders.length === 0) {
        responseContent =
          'No AI provider is connected. Go to **Settings → AI Providers** to add your API key and connect a model.\n\nSupported providers:\n- Gemini\n- DeepSeek\n- Kimi\n- Ollama (local)\n- OpenAI-compatible';
      } else {
        responseContent =
          "I'm ready to help! I can see your project structure and understand the context. What would you like me to do?";
      }

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseContent,
        timestamp: Date.now(),
        model: 'CodeAgent AI',
      };
      addAIMessage(assistantMsg);
      setIsGenerating(false);
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const activeProvider = providers.find((p) => p.id === selectedProvider);

  return (
    <div className="ide-ai-panel">
      {/* Header */}
      <div className="ai-panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={15} style={{ color: 'var(--accent-text)' }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
            AI Assistant
          </span>
        </div>
        <div style={{ display: 'flex', gap: 2 }}>
          <button className="icon-btn" title="New Chat" aria-label="New Chat" onClick={clearAIMessages}>
            <Plus size={15} />
          </button>
          <button className="icon-btn" title="History" aria-label="Chat History">
            <History size={15} />
          </button>
          <button className="icon-btn" title="More" aria-label="More Options">
            <MoreHorizontal size={15} />
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 2,
          padding: '6px 8px',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        {aiModes.map((mode) => (
          <button
            key={mode.id}
            className={`bottom-tab ${aiMode === mode.id ? 'active' : ''}`}
            onClick={() => setAIMode(mode.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}
          >
            {mode.icon}
            {mode.label}
          </button>
        ))}
      </div>

      {/* Chat Body */}
      <div className="ai-panel-body">
        {aiMessages.length === 0 ? (
          <div className="empty-state">
            <Sparkles size={36} className="icon" />
            <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
              {aiMode === 'agent' ? 'Start an Agent Task' : 'Ask anything'}
            </p>
            <p style={{ fontSize: 12 }}>
              {providers.filter((p) => p.isConnected).length === 0
                ? 'Connect an AI provider in Settings to get started'
                : 'I can help you write, explain, debug, and refactor code'}
            </p>
          </div>
        ) : (
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {aiMessages.map((msg) => (
              <div key={msg.id} style={{ display: 'flex', gap: 10 }}>
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 7,
                    background:
                      msg.role === 'user'
                        ? 'var(--bg-active)'
                        : 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {msg.role === 'user' ? (
                    <User size={13} color="var(--text-secondary)" />
                  ) : (
                    <Bot size={13} color="white" />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: 'var(--text-secondary)',
                      marginBottom: 4,
                    }}
                  >
                    {msg.role === 'user' ? 'You' : msg.model || 'AI'}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: 'var(--text-primary)',
                      lineHeight: 1.6,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'assistant' && (
                    <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                      <button className="icon-btn" title="Copy" style={{ width: 24, height: 24 }}>
                        <Copy size={12} />
                      </button>
                      <button className="icon-btn" title="Regenerate" style={{ width: 24, height: 24 }}>
                        <RefreshCw size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isGenerating && (
              <div style={{ display: 'flex', gap: 10 }}>
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 7,
                    background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Bot size={13} color="white" />
                </div>
                <div style={{ padding: '8px 0' }}>
                  <div
                    style={{
                      display: 'flex',
                      gap: 4,
                      alignItems: 'center',
                    }}
                  >
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                        animation: 'pulse 1s infinite',
                      }}
                    />
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                        animation: 'pulse 1s infinite 0.2s',
                      }}
                    />
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                        animation: 'pulse 1s infinite 0.4s',
                      }}
                    />
                  </div>
                </div>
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
              aiMode === 'agent'
                ? 'Describe a task for the agent...'
                : aiMode === 'edit'
                ? 'Describe the edit you want...'
                : aiMode === 'plan'
                ? 'Describe what to plan...'
                : 'Ask anything, @ for context...'
            }
            rows={1}
            style={{
              minHeight: 40,
            }}
          />
          <div className="ai-input-toolbar">
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="icon-btn" title="Attach File" style={{ width: 26, height: 26 }}>
                <Paperclip size={14} />
              </button>
              <button
                className="icon-btn"
                title="Select Model"
                onClick={() => {
                  toggleSettings();
                }}
                style={{
                  width: 'auto',
                  height: 26,
                  padding: '0 8px',
                  gap: 4,
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  display: 'flex',
                }}
              >
                <Sparkles size={12} />
                {activeProvider ? activeProvider.name : 'No model'}
                <ChevronDown size={10} />
              </button>
            </div>
            {isGenerating ? (
              <button
                className="icon-btn"
                onClick={() => setIsGenerating(false)}
                title="Stop"
                style={{
                  width: 28,
                  height: 28,
                  background: 'var(--error)',
                  borderRadius: 8,
                  color: 'white',
                }}
              >
                <Square size={12} />
              </button>
            ) : (
              <button
                className="icon-btn"
                onClick={handleSend}
                title="Send"
                style={{
                  width: 28,
                  height: 28,
                  background: input.trim() ? 'var(--accent)' : 'var(--bg-active)',
                  borderRadius: 8,
                  color: input.trim() ? 'white' : 'var(--text-disabled)',
                }}
              >
                <Send size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
