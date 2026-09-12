"""
Terminal PTY Session
Uses pywinpty to spawn a real ConPTY (Windows pseudo-terminal) process.
"""

import asyncio
import os
import sys
import shutil
from typing import Optional, Callable, Awaitable

try:
    import winpty
    WINPTY_AVAILABLE = True
except ImportError:
    WINPTY_AVAILABLE = False


def _find_shell(preferred: Optional[str] = None) -> str:
    """Find the best available shell on Windows."""
    candidates = ["powershell.exe", "pwsh.exe", "cmd.exe"]
    if preferred:
        candidates.insert(0, preferred)
        
    for candidate in candidates:
        path = shutil.which(candidate)
        if path:
            return path
    return "cmd.exe"


class PtySession:
    """
    Wraps a pywinpty PTY process.
    Reads output asynchronously and calls the provided `on_data` callback.
    """

    def __init__(self, session_id: str, cwd: str, cols: int = 120, rows: int = 30, shell: Optional[str] = None):
        self.session_id = session_id
        self.cwd = cwd
        self.cols = cols
        self.rows = rows

        self._pty: Optional[winpty.PTY] = None
        self._shell = _find_shell(shell)
        self._alive = False

        self._on_data_callbacks: list[Callable[[str], Awaitable[None]]] = []

    def add_data_callback(self, cb: Callable[[str], Awaitable[None]]):
        self._on_data_callbacks.append(cb)

    async def _dispatch_data(self, data: str):
        for cb in self._on_data_callbacks:
            try:
                await cb(data)
            except Exception:
                pass

    def start(self):
        """Spawn the PTY process."""
        if not WINPTY_AVAILABLE:
            raise RuntimeError("pywinpty is not installed. Please run `pip install pywinpty` inside the active environment.")

        self._pty = winpty.PTY(self.cols, self.rows)
        # Spawn shell
        env_dict = os.environ.copy()
        env_dict["TERM"] = "xterm-256color"
        env_str = "\0".join([f"{k}={v}" for k, v in env_dict.items()]) + "\0\0" # Ensure double null termination
        
        target_cwd = self.cwd if os.path.isdir(self.cwd) else os.path.expanduser("~")
        self._pty.spawn(
            self._shell,
            cwd=target_cwd,
            env=env_str,
        )
        self._alive = True

    async def start_read_loop(self):
        """Read output from the PTY in an async non-blocking loop."""
        while self._alive and self._pty:
            try:
                if not self._pty.isalive():
                    self._alive = False
                    break
                data = self._pty.read(blocking=False)
                if data:
                    await self._dispatch_data(data)
                else:
                    await asyncio.sleep(0.015)
            except Exception:
                await asyncio.sleep(0.015)

    def write(self, data: str):
        """Write keyboard input into the PTY."""
        if self._pty and self._alive:
            try:
                self._pty.write(data)
            except Exception:
                pass

    def resize(self, cols: int, rows: int):
        """Resize the PTY window."""
        self.cols = max(10, cols)
        self.rows = max(5, rows)
        if self._pty and self._alive:
            try:
                self._pty.set_size(self.cols, self.rows)
            except Exception:
                pass

    def kill(self):
        """Terminate the PTY process."""
        self._alive = False
        if self._pty:
            try:
                self._pty.cancel_io()
            except Exception:
                pass
            self._pty = None

    @property
    def alive(self) -> bool:
        return self._alive and (self._pty.isalive() if self._pty else False)
