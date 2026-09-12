"""
Workspace API Routes

GET  /api/workspace              — current workspace info
POST /api/workspace/open         — open a folder as workspace
POST /api/workspace/close        — close the current workspace
GET  /api/workspace/tree         — file tree for the current workspace
GET  /api/workspace/recent       — list recent projects
DELETE /api/workspace/recent     — remove or clear recents
"""

import os
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.core.workspace_state import (
    workspace_state,
    get_recents,
    remove_from_recents,
    clear_recents,
)

router = APIRouter(prefix="/api/workspace", tags=["workspace"])

# Directories to skip when scanning the workspace tree
_IGNORE_DIRS = {
    ".git", "node_modules", "__pycache__", ".next", "dist", "build",
    ".venv", "venv", ".mypy_cache", ".pytest_cache", ".ruff_cache",
    "coverage", ".turbo", ".parcel-cache", "out", ".cache",
}
_MAX_DEPTH = 6        # Limit recursion depth for very deep repos
_MAX_ENTRIES = 2000   # Safety cap on total nodes returned


def _build_tree(dir_path: Path, depth: int = 0, counter: list = None) -> list[dict]:
    """Recursively build a file-tree dict list from a directory."""
    if counter is None:
        counter = [0]
    tree = []
    if depth > _MAX_DEPTH or counter[0] >= _MAX_ENTRIES:
        return tree
    try:
        entries = sorted(
            os.scandir(dir_path),
            key=lambda e: (not e.is_dir(), e.name.lower())
        )
    except PermissionError:
        return tree

    for entry in entries:
        if entry.name.startswith(".") and entry.name not in {".env", ".gitignore", ".eslintrc"}:
            # Skip most hidden files/dirs; keep a few useful ones
            if entry.is_dir():
                continue
        if entry.name in _IGNORE_DIRS:
            continue
        if counter[0] >= _MAX_ENTRIES:
            break

        counter[0] += 1
        node = {
            "name": entry.name,
            "path": entry.path.replace("\\", "/"),  # Normalize to forward slashes
            "isDir": entry.is_dir(),
        }
        if entry.is_dir():
            node["children"] = _build_tree(Path(entry.path), depth + 1, counter)
        tree.append(node)
    return tree


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.get("")
async def get_workspace():
    """Return current workspace state."""
    return workspace_state.to_dict()


class OpenWorkspaceRequest(BaseModel):
    path: str


@router.post("/open")
async def open_workspace(req: OpenWorkspaceRequest):
    """Open a folder as the active workspace."""
    path = req.path.strip().strip('"').strip("'")  # Be forgiving with quotes/spaces
    try:
        workspace_state.open(path)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    return workspace_state.to_dict()


@router.post("/close")
async def close_workspace():
    """Close the current workspace."""
    workspace_state.close()
    return {"status": "closed"}


@router.get("/tree")
async def get_workspace_tree():
    """Return the file tree for the current workspace."""
    if not workspace_state.is_open():
        raise HTTPException(status_code=400, detail="No workspace is open")
    root = Path(workspace_state.root)
    tree = _build_tree(root)
    return {"root": workspace_state.root, "name": workspace_state.name, "tree": tree}


@router.get("/recent")
async def list_recent():
    """Return recently opened projects."""
    return {"recent": get_recents()}


class RemoveRecentRequest(BaseModel):
    path: str


@router.delete("/recent")
async def remove_recent(req: RemoveRecentRequest):
    """Remove a specific path from recents (does NOT delete the folder)."""
    remove_from_recents(req.path)
    return {"recent": get_recents()}


@router.delete("/recent/all")
async def clear_all_recents():
    """Clear all recent projects."""
    clear_recents()
    return {"recent": []}
