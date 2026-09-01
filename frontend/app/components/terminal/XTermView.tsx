'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

import { WS_BASE_URL } from '../../core/config';

const WS_BASE = `${WS_BASE_URL}/api/terminal/ws`;

interface XTermViewProps {
  sessionId: string;
  cwd?: string;
  isActive: boolean;
  onDead?: () => void;
}

/**
 * XTermView — mounts a single xterm.js instance for a PTY session.
 * All I/O is handled through refs; no React state re-renders for terminal output.
 */
export default function XTermView({ sessionId, cwd = 'C:\\', isActive, onDead }: XTermViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<XTerm | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const mounted = useRef(false);

  const sendMessage = useCallback((msg: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  // Main mount
  useEffect(() => {
    if (!sessionId || sessionId === 'undefined') return;
    if (mounted.current || !containerRef.current) return;
    mounted.current = true;

    // 1. Create the xterm.js terminal
    const term = new XTerm({
      fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
      fontSize: 13,
      lineHeight: 1.4,
      theme: {
        background: '#0f0f0f',
        foreground: '#e4e4e7',
        cursor: '#3b82f6',
        cursorAccent: '#0f0f0f',
        black: '#1a1a1a',
        red: '#ef4444',
        green: '#22c55e',
        yellow: '#eab308',
        blue: '#3b82f6',
        magenta: '#a855f7',
        cyan: '#06b6d4',
        white: '#d4d4d8',
        brightBlack: '#52525b',
        brightRed: '#f87171',
        brightGreen: '#4ade80',
        brightYellow: '#facc15',
        brightBlue: '#60a5fa',
        brightMagenta: '#c084fc',
        brightCyan: '#22d3ee',
        brightWhite: '#f4f4f5',
      },
      allowTransparency: true,
      cursorBlink: true,
      cursorStyle: 'block',
      scrollback: 2000,
    });

    // 2. FitAddon
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    termRef.current = term;
    fitRef.current = fitAddon;

    // 3. Mount
    term.open(containerRef.current);
    fitAddon.fit();
    term.focus();

    // 4. WebSocket
    const ws = new WebSocket(`${WS_BASE}/${sessionId}?cwd=${encodeURIComponent(cwd)}`);
    wsRef.current = ws;

    ws.onopen = () => {
      // Send initial size
      const { cols, rows } = term;
      sendMessage({ type: 'resize', cols, rows });
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'output') {
          term.write(msg.data);
        } else if (msg.type === 'status' && msg.alive === false) {
          term.write('\r\n\x1b[31mProcess exited.\x1b[0m\r\n');
          onDead?.();
        } else if (msg.type === 'error') {
          term.write(`\r\n\x1b[31mError: ${msg.message}\x1b[0m\r\n`);
        }
      } catch {
        // non-JSON — shouldn't happen
      }
    };

    ws.onerror = () => {
      term.write('\r\n\x1b[31mWebSocket error — backend may be down.\x1b[0m\r\n');
    };

    ws.onclose = () => {
      term.write('\r\n\x1b[90mConnection closed.\x1b[0m\r\n');
    };

    // 5. Keyboard input
    term.onData((data) => {
      sendMessage({ type: 'input', data });
    });

    // 6. Resize observer
    const observer = new ResizeObserver(() => {
      try {
        fitAddon.fit();
        const { cols, rows } = term;
        sendMessage({ type: 'resize', cols, rows });
      } catch {
        // may fail during unmount
      }
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
      ws.close();
      term.dispose();
      mounted.current = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // Re-focus when tab becomes active
  useEffect(() => {
    if (isActive && termRef.current) {
      termRef.current.focus();
      try { fitRef.current?.fit(); } catch {}
    }
  }, [isActive]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    />
  );
}
