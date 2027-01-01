import logging
import os

import openai
from fastapi import HTTPException
from pydantic import ValidationError

from backend.models import RecipeReview

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """
You extract recipes from user-provided text or a recipe image.
Return a structured recipe review with these fields:
- title: string or null
- notes: string or null
- servings: integer or null
- prep_time_minutes: integer or null
- cook_time_minutes: integer or null
- ingredients: array of objects with name, quantity (string or null), and
  notes (string or null)
- instructions: array of step strings. Number the instructions in the order they should be performed.
- clarification_questions: array of concise questions for details that are
  missing, ambiguous, or unreadable

Do not invent ingredients, quantities, times, or steps. Use null or an empty
array for information that is not present. Ask a clarification question when
an important detail cannot be read or reliably inferred. Do not answer your
own clarification questions. When user-provided summary or notes are included,
preserve them in the notes field without inventing extra personal context.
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
    source_notes: str | None,
) -> RecipeReview:
    api_key = _required_setting("OPENAI_API_KEY")
    model = _required_setting("OPENAI_MODEL")

    user_content: list[dict[str, object]] = []
    if suggested_title:
        user_content.append(
            {
                "type": "input_text",
                "text": f"User-provided recipe name: {suggested_title}",
            }
        )
    if source_notes:
        user_content.append(
            {
                "type": "input_text",
                "text": f"User-provided recipe summary or notes: {source_notes}",
            }
        )
    if source_text:
        user_content.append({"type": "input_text", "text": source_text})
    if image_data_url:
        user_content.append(
            {
                "type": "input_image",
                "image_url": image_data_url,
                "detail": "auto",
            }
        )

    try:
        async with openai.AsyncOpenAI(
            api_key=api_key,
            timeout=90.0,
        ) as client:
            response = await client.responses.parse(
                model=model,
                input=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_content},
                ],
                text_format=RecipeReview,
            )
    except openai.APITimeoutError as error:
        logger.warning("OpenAI recipe analysis timed out")
        raise HTTPException(
            status_code=504,
            detail="Recipe analysis timed out. Please try again.",
        ) from error
    except openai.RateLimitError as error:
        logger.warning("OpenAI recipe analysis was rate limited")
        raise HTTPException(
            status_code=503,
            detail="Recipe analysis is temporarily rate limited. Please try again shortly.",
        ) from error
    except openai.APIStatusError as error:
        logger.warning("OpenAI recipe analysis returned HTTP %s", error.status_code)
        if error.status_code in {401, 403}:
            detail = (
                "OpenAI rejected the API key. Check OPENAI_API_KEY in the "
                "backend environment and restart FastAPI."
            )
        elif error.status_code == 404:
            detail = (
                "OpenAI could not find the configured model. Check OPENAI_MODEL."
            )
        elif error.status_code == 400:
            detail = (
                "OpenAI rejected the request. Check that OPENAI_MODEL supports "
                "the Responses API and structured outputs; image review also "
                "requires vision support."
            )
        else:
            detail = "OpenAI could not complete the recipe analysis."
        raise HTTPException(
            status_code=502,
            detail=detail,
        ) from error
    except openai.APIConnectionError as error:
        logger.warning("Could not reach OpenAI for recipe analysis")
        raise HTTPException(
            status_code=502,
            detail="Could not reach OpenAI. Please try again.",
        ) from error
    except ValidationError as error:
        logger.warning("OpenAI returned data outside the recipe review schema")
        raise HTTPException(
            status_code=502,
            detail="OpenAI returned an invalid recipe review. Please try again.",
        ) from error

    if response.output_parsed is None:
        logger.warning("OpenAI returned no parsed recipe review")
        raise HTTPException(
            status_code=502,
            detail="OpenAI could not extract a recipe from that input.",
        )

    return response.output_parsed
