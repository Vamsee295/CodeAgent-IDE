"""
Workspace State Singleton

Holds the currently opened workspace for the lifetime of the backend process.
Also persists to disk so state survives backend restarts.
"""

import json
import os
from pathlib import Path
from dataclasses import dataclass, field, asdict
from typing import Optional

# Where we persist state between restarts
_DATA_DIR = Path(__file__).parent.parent.parent / "data"
_STATE_FILE = _DATA_DIR / "workspace_state.json"
_RECENT_FILE = _DATA_DIR / "recent_projects.json"


def _ensure_data_dir():
    _DATA_DIR.mkdir(parents=True, exist_ok=True)


# ---------------------------------------------------------------------------
# Project type detection
# ---------------------------------------------------------------------------

_PROJECT_MARKERS = [
    ("next.config.ts", "Next.js"),
    ("next.config.js", "Next.js"),
    ("next.config.mjs", "Next.js"),
    ("vite.config.ts", "Vite"),
    ("vite.config.js", "Vite"),
    ("nuxt.config.ts", "Nuxt"),
    ("nuxt.config.js", "Nuxt"),
    ("package.json", "Node.js"),
    ("tsconfig.json", "TypeScript"),
    ("requirements.txt", "Python"),
    ("pyproject.toml", "Python"),
    ("setup.py", "Python"),
    ("Cargo.toml", "Rust"),
    ("go.mod", "Go"),
    ("pom.xml", "Java / Maven"),
    ("build.gradle", "Java / Gradle"),
    ("build.gradle.kts", "Kotlin / Gradle"),
    ("CMakeLists.txt", "C/C++"),
    ("Makefile", "Make"),
    ("Dockerfile", "Docker"),
    ("docker-compose.yml", "Docker"),
    ("docker-compose.yaml", "Docker"),
]


def detect_project_types(root: Path) -> list[str]:
    """Return a list of detected project/framework types for a given root."""
    detected = []
    seen = set()
    for filename, label in _PROJECT_MARKERS:
        if label in seen:
            continue
        if (root / filename).exists():
            detected.append(label)
            seen.add(label)
    return detected


def detect_git(root: Path) -> bool:
    return (root / ".git").is_dir()


# ---------------------------------------------------------------------------
# Workspace State
# ---------------------------------------------------------------------------

@dataclass
class WorkspaceState:
    root: Optional[str] = None          # Absolute path string, e.g. D:\Projects\MyProject
    name: Optional[str] = None          # Basename of root
    detected_types: list[str] = field(default_factory=list)
    git_detected: bool = False

    def is_open(self) -> bool:
        return self.root is not None and Path(self.root).is_dir()

    def open(self, path: str):
        """Open a new workspace folder."""
        root = Path(path).resolve()
        if not root.is_dir():
            raise ValueError(f"Not a directory: {path}")
        self.root = str(root)
        self.name = root.name
        self.detected_types = detect_project_types(root)
        self.git_detected = detect_git(root)
        self._save()
        _add_to_recents(self.root, self.name)

    def close(self):
        self.root = None
        self.name = None
        self.detected_types = []
        self.git_detected = False
        self._save()

    def to_dict(self) -> dict:
        return {
            "root": self.root,
            "name": self.name,
            "detected_types": self.detected_types,
            "git_detected": self.git_detected,
            "is_open": self.is_open(),
        }

    def _save(self):
        _ensure_data_dir()
        try:
            _STATE_FILE.write_text(
                json.dumps(asdict(self), indent=2, ensure_ascii=False),
                encoding="utf-8"
            )
        except Exception:
            pass

    @classmethod
    def load(cls) -> "WorkspaceState":
        """Load persisted state or return a fresh empty state."""
        _ensure_data_dir()
        if _STATE_FILE.exists():
            try:
                data = json.loads(_STATE_FILE.read_text(encoding="utf-8"))
                state = cls(
                    root=data.get("root"),
                    name=data.get("name"),
                    detected_types=data.get("detected_types", []),
                    git_detected=data.get("git_detected", False),
                )
                # Validate that persisted root still exists
                if state.root and not Path(state.root).is_dir():
                    state.root = None
                    state.name = None
                return state
            except Exception:
                pass
        return cls()


# ---------------------------------------------------------------------------
# Recent Projects
# ---------------------------------------------------------------------------

def _load_recents() -> list[dict]:
    _ensure_data_dir()
    if _RECENT_FILE.exists():
        try:
            return json.loads(_RECENT_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return []


def _save_recents(recents: list[dict]):
    _ensure_data_dir()
    try:
        _RECENT_FILE.write_text(
            json.dumps(recents, indent=2, ensure_ascii=False),
            encoding="utf-8"
        )
    except Exception:
        pass


def _add_to_recents(path: str, name: str):
    import time
    recents = _load_recents()
    # Remove existing entry for this path
    recents = [r for r in recents if r.get("path") != path]
    # Prepend new entry
    recents.insert(0, {
        "name": name,
        "path": path,
        "lastOpened": int(time.time()),
    })
    # Keep max 20 entries
    _save_recents(recents[:20])


def get_recents() -> list[dict]:
    return _load_recents()


def remove_from_recents(path: str):
    recents = [r for r in _load_recents() if r.get("path") != path]
    _save_recents(recents)


def clear_recents():
    _save_recents([])


# ---------------------------------------------------------------------------
# Singleton instance — import this everywhere
# ---------------------------------------------------------------------------

workspace_state: WorkspaceState = WorkspaceState.load()
