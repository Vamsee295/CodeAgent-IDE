"""
File System API Routes

Uses the active workspace (from workspace_state) as the root for all operations.
Falls back to the WORKSPACE_ROOT env var or the project directory only if no
workspace has been opened.
"""

import os
import shutil
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.core.workspace_state import workspace_state

router = APIRouter(prefix="/api/files", tags=["files"])

# Directories to ignore when building the tree to avoid huge payloads
IGNORE_DIRS = {
    ".git", "node_modules", "__pycache__", ".next", "dist", "build",
    ".venv", "venv", ".mypy_cache", ".pytest_cache", ".ruff_cache",
    "coverage", ".turbo", ".parcel-cache", "out",
}


def _get_workspace_root() -> Path:
    """Return the current workspace root, or raise a 400 if none is open."""
    if workspace_state.is_open():
        return Path(workspace_state.root).resolve()
    # Legacy fallback: use env var or project parent directory
    fallback = os.environ.get(
        "WORKSPACE_ROOT",
        str(Path(__file__).parent.parent.parent.parent)
    )
    return Path(fallback).resolve()


def _assert_in_workspace(target: Path) -> Path:
    """Resolve a path and ensure it is inside the current workspace root."""
    root = _get_workspace_root()
    target = target.resolve()
    try:
        target.relative_to(root)
    except ValueError:
        raise HTTPException(
            status_code=403,
            detail=f"Path is outside the workspace: {target}"
        )
    return target


def build_file_tree(dir_path: Path) -> list[dict]:
    tree = []
    try:
        entries = sorted(os.scandir(dir_path), key=lambda e: (not e.is_dir(), e.name.lower()))
        for entry in entries:
            if entry.name in IGNORE_DIRS:
                continue
            if entry.name.startswith(".") and entry.is_dir() and entry.name not in {".github"}:
                continue
            node = {
                "name": entry.name,
                "path": entry.path.replace("\\", "/"),
                "isDir": entry.is_dir(),
            }
            if entry.is_dir():
                node["children"] = build_file_tree(Path(entry.path))
            tree.append(node)
    except PermissionError:
        pass
    return tree


# ── Tree ─────────────────────────────────────────────────────────────────────

@router.get("/tree")
async def get_file_tree():
    """Returns the file tree for the current workspace."""
    root_path = _get_workspace_root()
    if not root_path.exists():
        raise HTTPException(status_code=404, detail="Workspace root not found")
    return build_file_tree(root_path)


# ── Content ───────────────────────────────────────────────────────────────────

@router.get("/content")
async def get_file_content(path: str):
    """Reads the content of a file within the workspace."""
    file_path = _assert_in_workspace(Path(path))
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    try:
        content = file_path.read_text(encoding="utf-8")
        return {"content": content}
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="Cannot read binary file")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class SaveContentRequest(BaseModel):
    content: str


@router.put("/content")
async def save_file_content(path: str, request: SaveContentRequest):
    """Saves content to a file within the workspace."""
    file_path = _assert_in_workspace(Path(path))
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    try:
        file_path.write_text(request.content, encoding="utf-8")
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Create ────────────────────────────────────────────────────────────────────

class CreateNodeRequest(BaseModel):
    isDir: bool


@router.post("/create")
async def create_node(path: str, request: CreateNodeRequest):
    """Creates a new file or directory in the workspace."""
    target_path = _assert_in_workspace(Path(path))
    if target_path.exists():
        raise HTTPException(status_code=400, detail="Already exists")
    try:
        if request.isDir:
            target_path.mkdir(parents=True)
        else:
            target_path.parent.mkdir(parents=True, exist_ok=True)
            target_path.touch()
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Delete ────────────────────────────────────────────────────────────────────

@router.delete("/delete")
async def delete_node(path: str):
    """Deletes a file or directory within the workspace."""
    target_path = _assert_in_workspace(Path(path))
    if not target_path.exists():
        raise HTTPException(status_code=404, detail="Not found")
    try:
        if target_path.is_dir():
            shutil.rmtree(target_path)
        else:
            target_path.unlink()
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── Rename / Move ─────────────────────────────────────────────────────────────

class RenameNodeRequest(BaseModel):
    newPath: str


@router.post("/rename")
async def rename_node(path: str, request: RenameNodeRequest):
    """Renames or moves a file within the workspace."""
    target_path = _assert_in_workspace(Path(path))
    new_path = _assert_in_workspace(Path(request.newPath))
    if not target_path.exists():
        raise HTTPException(status_code=404, detail="Not found")
    if new_path.exists():
        raise HTTPException(status_code=400, detail="Destination already exists")
    try:
        new_path.parent.mkdir(parents=True, exist_ok=True)
        target_path.rename(new_path)
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
