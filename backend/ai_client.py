import logging
import os

import httpx
from fastapi import HTTPException
from pydantic import ValidationError

from backend.models import RecipeReview

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """
You extract recipes from user-provided text or a recipe image.
Return one JSON object with these fields:
- title: string or null
- description: string or null
- servings: integer or null
- prep_time_minutes: integer or null
- cook_time_minutes: integer or null
- ingredients: array of objects with name, quantity (string or null), and
  notes (string or null)
- instructions: array of step strings
- clarification_questions: array of concise questions for details that are
  missing, ambiguous, or unreadable

Do not invent ingredients, quantities, times, or steps. Use null or an empty
array for information that is not present. Ask a clarification question when
an important detail cannot be read or reliably inferred. Do not answer your
own clarification questions. Return JSON only.
""".strip()


def _required_setting(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise HTTPException(
            status_code=503,
            detail=f"Recipe AI is not configured. Set {name} in the backend environment.",
        )
    return value


async def review_recipe(
    *,
    source_text: str | None,
    image_data_url: str | None,
    suggested_title: str | None,
) -> RecipeReview:
    base_url = _required_setting("AI_BASE_URL").rstrip("/")
    api_key = _required_setting("AI_API_KEY")
    model = _required_setting("AI_MODEL")

    user_content: list[dict[str, object]] = []
    if suggested_title:
        user_content.append(
            {
                "type": "text",
                "text": f"User-provided recipe name: {suggested_title}",
            }
        )
    if source_text:
        user_content.append({"type": "text", "text": source_text})
    if image_data_url:
        user_content.append(
            {
                "type": "image_url",
                "image_url": {"url": image_data_url},
            }
        )

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(90.0)) as client:
            response = await client.post(
                f"{base_url}/chat/completions",
                headers={"Authorization": f"Bearer {api_key}"},
                json={
                    "model": model,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": user_content},
                    ],
                },
            )
            response.raise_for_status()
    except httpx.TimeoutException as error:
        logger.warning("Recipe AI request timed out")
        raise HTTPException(
            status_code=504,
            detail="Recipe analysis timed out. Please try again.",
        ) from error
    except httpx.HTTPStatusError as error:
        status_code = error.response.status_code
        logger.warning("Recipe AI provider returned HTTP %s", status_code)
        if status_code == 429:
            raise HTTPException(
                status_code=503,
                detail="Recipe analysis is temporarily rate limited. Please try again shortly.",
            ) from error
        raise HTTPException(
            status_code=502,
            detail="The recipe AI provider could not complete the analysis.",
        ) from error
    except httpx.RequestError as error:
        logger.exception("Could not reach the recipe AI provider")
        raise HTTPException(
            status_code=502,
            detail="Could not reach the recipe AI provider.",
        ) from error

    try:
        provider_payload = response.json()
        content = provider_payload["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError) as error:
        logger.exception("Recipe AI provider returned an unexpected response")
        raise HTTPException(
            status_code=502,
            detail="The recipe AI provider returned an unreadable response.",
        ) from error

    if not isinstance(content, str):
        raise HTTPException(
            status_code=502,
            detail="The recipe AI provider returned an invalid recipe review.",
        )

    try:
        return RecipeReview.model_validate_json(content)
    except ValidationError as error:
        logger.warning("Recipe AI output did not match the recipe review schema")
        raise HTTPException(
            status_code=502,
            detail="The recipe AI returned data in an unexpected format. Please try again.",
        ) from error
