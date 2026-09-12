"""
Terminal WebSocket Routes

WebSocket endpoint: /api/terminal/ws/{session_id}

Message Protocol
-----------------
Frontend -> Backend:
  {"type": "input",  "data": "npm run dev\r"}
  {"type": "resize", "cols": 120, "rows": 30}
  {"type": "kill"}

Backend -> Frontend:
  {"type": "output", "data": "...raw terminal bytes..."}
  {"type": "status", "alive": true}
  {"type": "error",  "message": "PTY creation failed"}
"""

import asyncio
import json
import uuid
import os

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException

from app.terminal.manager import terminal_manager
from app.core.workspace_state import workspace_state

router = APIRouter(prefix="/api/terminal", tags=["terminal"])


@router.get("/sessions")
async def list_sessions():
    """List all active terminal sessions."""
    return {"sessions": terminal_manager.list_sessions()}


from pydantic import BaseModel
from typing import Optional

class CreateSessionRequest(BaseModel):
    cwd: Optional[str] = None   # If None, defaults to workspace root
    shell: Optional[str] = None

@router.post("/create")
async def create_session(req: CreateSessionRequest):
    """Create a new terminal session and return its ID."""
    # Default cwd: workspace root > user home
    cwd = req.cwd
    if not cwd:
        if workspace_state.is_open():
            cwd = workspace_state.root
        else:
            cwd = os.path.expanduser("~")
    session_id = str(uuid.uuid4())
    try:
        terminal_manager.create_session(session_id, cwd=cwd, shell=req.shell)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    return {"session_id": session_id}


@router.delete("/session/{session_id}")
async def delete_session(session_id: str):
    """Kill and remove a terminal session."""
    terminal_manager.kill_session(session_id)
    return {"status": "killed", "session_id": session_id}


@router.websocket("/ws/{session_id}")
async def terminal_websocket(websocket: WebSocket, session_id: str):
    """
    WebSocket endpoint for a terminal session.

    The client connects, sends the initial 'connect' message,
    and begins bidirectional I/O with a PTY.
    """
    await websocket.accept()

    # Look for an existing session or create one
    session = terminal_manager.get_session(session_id)
    if session is None:
        # Auto-create if not found — use workspace root if available
        if workspace_state.is_open():
            cwd = workspace_state.root
        else:
            cwd = os.path.expanduser("~")
        try:
            session = terminal_manager.create_session(session_id, cwd=cwd)
        except Exception as e:
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": f"Failed to create PTY session: {str(e)}"
            }))
            await websocket.close()
            return

    # Register output callback: send PTY output to WebSocket
    async def send_output(data: str):
        try:
            if websocket.client_state.name == "CONNECTED":
                await websocket.send_text(json.dumps({"type": "output", "data": data}))
        except Exception:
            pass

    session.add_data_callback(send_output)

    # Start the read loop as a background task
    read_task = asyncio.create_task(session.start_read_loop())

    # Send initial status
    await websocket.send_text(json.dumps({"type": "status", "alive": True}))

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                msg = json.loads(raw)
            except json.JSONDecodeError:
                continue

            msg_type = msg.get("type")

            if msg_type == "input":
                data = msg.get("data", "")
                session.write(data)

            elif msg_type == "resize":
                cols = int(msg.get("cols", 120))
                rows = int(msg.get("rows", 30))
                session.resize(cols, rows)

            elif msg_type == "kill":
                session.kill()
                terminal_manager.kill_session(session_id)
                await websocket.send_text(json.dumps({"type": "status", "alive": False}))
                break

    except WebSocketDisconnect:
        pass
    except Exception:
        pass
    finally:
        read_task.cancel()
        # Don't auto-kill the session so it can be reconnected if WS drops
