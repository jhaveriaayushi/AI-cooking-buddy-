import os
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException

from backend.ai_client import review_recipe
from backend.models import RecipeReview


class OpenAIRecipeClientTests(unittest.IsolatedAsyncioTestCase):
    async def test_text_review_uses_openai_structured_output(self) -> None:
        expected_review = RecipeReview(title="Tomato pasta")
        client = AsyncMock()
        client.__aenter__.return_value = client
        client.responses.parse.return_value = SimpleNamespace(
            output_parsed=expected_review
        )

        with (
            patch.dict(
                os.environ,
                {"OPENAI_API_KEY": "test-key", "OPENAI_MODEL": "test-model"},
                clear=True,
            ),
            patch("backend.ai_client.openai.AsyncOpenAI", return_value=client) as sdk,
        ):
            result = await review_recipe(
                source_text="Pasta with tomatoes",
                image_data_url=None,
                suggested_title=None,
                source_notes="Family recipe",
            )

        self.assertEqual(result, expected_review)
        sdk.assert_called_once_with(api_key="test-key", timeout=90.0)
        parse_call = client.responses.parse.call_args.kwargs
        self.assertEqual(parse_call["model"], "test-model")
        self.assertIs(parse_call["text_format"], RecipeReview)
        self.assertEqual(parse_call["input"][1]["content"][0]["text"], "Pasta with tomatoes")
        self.assertEqual(
            parse_call["input"][1]["content"][1]["text"],
            "User-provided recipe summary or notes: Family recipe",
        )

    async def test_image_review_sends_responses_api_image_input(self) -> None:
        client = AsyncMock()
        client.__aenter__.return_value = client
        client.responses.parse.return_value = SimpleNamespace(
            output_parsed=RecipeReview(title="Recipe from image")
        )

        with (
            patch.dict(
                os.environ,
                {"OPENAI_API_KEY": "test-key", "OPENAI_MODEL": "vision-model"},
                clear=True,
            ),
            patch("backend.ai_client.openai.AsyncOpenAI", return_value=client),
        ):
            await review_recipe(
                source_text=None,
                image_data_url="data:image/png;base64,dGVzdA==",
                suggested_title=None,
                source_notes=None,
            )

        image_input = client.responses.parse.call_args.kwargs["input"][1]["content"][0]
        self.assertEqual(image_input["type"], "input_image")
        self.assertEqual(
            image_input["image_url"],
            "data:image/png;base64,dGVzdA==",
        )

    async def test_missing_openai_key_returns_configuration_error(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(HTTPException) as raised:
                await review_recipe(
                    source_text="A recipe",
                    image_data_url=None,
                    suggested_title=None,
                    source_notes=None,
                )

        self.assertEqual(raised.exception.status_code, 503)
        self.assertIn("OPENAI_API_KEY", raised.exception.detail)

    async def test_unparsed_openai_response_is_reported(self) -> None:
        client = AsyncMock()
        client.__aenter__.return_value = client
        client.responses.parse.return_value = SimpleNamespace(output_parsed=None)

        with (
            patch.dict(
                os.environ,
                {"OPENAI_API_KEY": "test-key", "OPENAI_MODEL": "test-model"},
                clear=True,
            ),
            patch("backend.ai_client.openai.AsyncOpenAI", return_value=client),
        ):
            with self.assertRaises(HTTPException) as raised:
                await review_recipe(
                    source_text="A recipe",
                    image_data_url=None,
                    suggested_title=None,
                    source_notes=None,
                )

        self.assertEqual(raised.exception.status_code, 502)
