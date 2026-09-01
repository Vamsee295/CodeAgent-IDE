import asyncio
import uuid
import time
import sys
from typing import Dict, Optional, Any
from dataclasses import dataclass, field


@dataclass
class ProcessEntry:
    process_id: str
    command: str
    cwd: str
    status: str = "starting"
    pid: Optional[int] = None
    started_at: float = field(default_factory=time.time)
    exit_code: Optional[int] = None
    process: Optional[Any] = None
    terminal_id: Optional[str] = None
    task_id: Optional[str] = None
    detected_ports: list = field(default_factory=list)


class ProcessManager:
    def __init__(self):
        self._processes: Dict[str, ProcessEntry] = {}

    def create_entry(self, command: str, cwd: str, terminal_id: str = None) -> str:
        process_id = str(uuid.uuid4())
        entry = ProcessEntry(
            process_id=process_id,
            command=command,
            cwd=cwd,
            terminal_id=terminal_id,
        )
        self._processes[process_id] = entry
        return process_id

    def get_entry(self, process_id: str) -> Optional[ProcessEntry]:
        return self._processes.get(process_id)

    def list_entries(self) -> list:
        return [
            {
                "process_id": e.process_id,
                "command": e.command,
                "cwd": e.cwd,
                "status": e.status,
                "pid": e.pid,
                "started_at": e.started_at,
                "exit_code": e.exit_code,
                "terminal_id": e.terminal_id,
                "detected_ports": e.detected_ports,
            }
            for e in self._processes.values()
        ]

    async def kill_process(self, process_id: str) -> bool:
        entry = self._processes.get(process_id)
        if not entry:
            return False
        if entry.process:
            try:
                entry.process.terminate()
                entry.status = "stopping"
                return True
            except Exception:
                return False
        return False

    def update_status(self, process_id: str, status: str, exit_code: int = None):
        entry = self._processes.get(process_id)
        if entry:
            entry.status = status
            if exit_code is not None:
                entry.exit_code = exit_code

    def set_pid(self, process_id: str, pid: int):
        entry = self._processes.get(process_id)
        if entry:
            entry.pid = pid

    def add_port(self, process_id: str, port: int):
        entry = self._processes.get(process_id)
        if entry and port not in entry.detected_ports:
            entry.detected_ports.append(port)

    def remove_entry(self, process_id: str):
        self._processes.pop(process_id, None)


# Global singleton
process_manager = ProcessManager()
