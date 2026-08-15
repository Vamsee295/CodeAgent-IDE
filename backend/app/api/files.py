from fastapi import APIRouter

router = APIRouter(prefix="/api/files", tags=["files"])


@router.get("/health")
async def files_health():
    return {"status": "ok", "service": "files"}
