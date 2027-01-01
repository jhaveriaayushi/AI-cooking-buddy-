import base64
import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from backend.ai_client import review_recipe
from backend.models import RecipeReview

load_dotenv()

logger = logging.getLogger(__name__)
MAX_IMAGE_BYTES = 10 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _frontend_origins() -> list[str]:
    configured_origins = os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    )
    return [
        origin.strip().rstrip("/")
        for origin in configured_origins.split(",")
        if origin.strip()
    ]


app = FastAPI(title="Cooking Buddy Recipe API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_frontend_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/recipes/analyze", response_model=RecipeReview)
async def analyze_recipe(
    source_text: str | None = Form(default=None, max_length=30000),
    source_image: UploadFile | None = File(default=None),
    title: str | None = Form(default=None, max_length=180),
    source_notes: str | None = Form(default=None, max_length=3000),
) -> RecipeReview:
    cleaned_text = source_text.strip() if source_text else ""
    has_text = bool(cleaned_text)
    has_image = source_image is not None

    if has_text == has_image:
        raise HTTPException(
            status_code=422,
            detail="Provide either recipe text or one image.",
        )

    image_data_url = None
    if source_image is not None:
        content_type = (source_image.content_type or "").split(";")[0].lower()
        if content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=415,
                detail="Upload a JPG, PNG, or WEBP image.",
            )

        try:
            image_bytes = await source_image.read(MAX_IMAGE_BYTES + 1)
        finally:
            await source_image.close()

        if not image_bytes:
            raise HTTPException(status_code=422, detail="The uploaded image is empty.")
        if len(image_bytes) > MAX_IMAGE_BYTES:
            raise HTTPException(
                status_code=413,
                detail="The image must be 10 MB or smaller.",
            )

        encoded_image = base64.b64encode(image_bytes).decode("ascii")
        image_data_url = f"data:{content_type};base64,{encoded_image}"

    return await review_recipe(
        source_text=cleaned_text or None,
        image_data_url=image_data_url,
        suggested_title=title.strip() if title and title.strip() else None,
        source_notes=source_notes.strip() if source_notes and source_notes.strip() else None,
    )
