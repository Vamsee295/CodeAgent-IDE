"""
Terminal Session Manager
Tracks all active PTY sessions by session_id.
"""

import asyncio
import os
from typing import Dict, Optional
from .pty_session import PtySession


class TerminalManager:
    def __init__(self):
        self._sessions: Dict[str, PtySession] = {}

    def create_session(
        self,
        session_id: str,
        cwd: str = "C:\\",
        cols: int = 120,
        rows: int = 30,
        shell: Optional[str] = None,
    ) -> PtySession:
        """Create a new PTY session and start it."""
        # Prefer workspace root or home dir as cwd
        resolved_cwd = cwd if os.path.isdir(cwd) else os.path.expanduser("~")

        session = PtySession(session_id, cwd=resolved_cwd, cols=cols, rows=rows, shell=shell)
        session.start()
        self._sessions[session_id] = session
        return session

    def get_session(self, session_id: str) -> Optional[PtySession]:
        return self._sessions.get(session_id)

    def kill_session(self, session_id: str):
        session = self._sessions.pop(session_id, None)
        if session:
            session.kill()

    def kill_all(self):
        for session_id in list(self._sessions.keys()):
            self.kill_session(session_id)

    def list_sessions(self) -> list:
        return [
            {
                "session_id": sid,
                "alive": s.alive,
                "cwd": s.cwd,
                "cols": s.cols,
                "rows": s.rows,
            }
            for sid, s in self._sessions.items()
        ]


# Global singleton
terminal_manager = TerminalManager()
