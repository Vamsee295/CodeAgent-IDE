from fastapi import APIRouter

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("/health")
async def settings_health():
    return {"status": "ok", "service": "settings"}
