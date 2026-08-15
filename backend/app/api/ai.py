from fastapi import APIRouter

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.get("/health")
async def ai_health():
    return {"status": "ok", "service": "ai"}
