from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
import os
from pathlib import Path

router = APIRouter(prefix="/api/files", tags=["files"])

# Determine the workspace root (default to the parent of the 'backend' folder)
# This assumes backend is run from the 'backend' folder or the project root.
BASE_DIR = Path(__file__).parent.parent.parent.parent
WORKSPACE_ROOT = os.environ.get("WORKSPACE_ROOT", str(BASE_DIR))

# Directories to ignore when building the tree to avoid huge payloads
IGNORE_DIRS = {".git", "node_modules", "__pycache__", ".next", "dist", "build", ".venv", "venv"}

class FileContentUpdate(BaseModel):
    content: str

def build_file_tree(dir_path: Path) -> list[dict]:
    tree = []
    try:
        entries = sorted(os.scandir(dir_path), key=lambda e: (not e.is_dir(), e.name.lower()))
        for entry in entries:
            if entry.name in IGNORE_DIRS:
                continue
                
            node = {
                "name": entry.name,
                "path": entry.path,
                "isDir": entry.is_dir()
            }
            if entry.is_dir():
                # We could recursively build children, but for a huge workspace it might be slow.
                # However, for our React state, a fully populated tree is easiest to handle.
                node["children"] = build_file_tree(Path(entry.path))
                
            tree.append(node)
    except PermissionError:
        pass
    return tree

@router.get("/tree")
async def get_file_tree():
    """Returns the file tree for the current workspace."""
    root_path = Path(WORKSPACE_ROOT).resolve()
    if not root_path.exists():
        raise HTTPException(status_code=404, detail="Workspace root not found")
        
    return build_file_tree(root_path)


@router.get("/content")
async def get_file_content(path: str):
    """Reads the content of a specific file."""
    file_path = Path(path).resolve()
    
    # Basic security check (prevent directory traversal outside workspace)
    # if not str(file_path).startswith(str(Path(WORKSPACE_ROOT).resolve())):
    #     raise HTTPException(status_code=403, detail="Access denied")
        
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
        
    try:
        # Assuming UTF-8 for code files
        content = file_path.read_text(encoding="utf-8")
        return {"content": content}
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="Cannot read binary files")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class SaveContentRequest(BaseModel):
    content: str

@router.put("/content")
async def save_file_content(path: str, request: SaveContentRequest):
    """Saves content to a specific file."""
    file_path = Path(path).resolve()
    
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
        
    try:
        file_path.write_text(request.content, encoding="utf-8")
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
