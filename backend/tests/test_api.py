import unittest
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.models import RecipeReview


class RecipeAnalysisApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_health_check(self) -> None:
        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_analysis_requires_exactly_one_source(self) -> None:
        response = self.client.post("/api/recipes/analyze")

        self.assertEqual(response.status_code, 422)

    def test_analysis_returns_structured_review(self) -> None:
        expected_review = RecipeReview(
            title="Tomato pasta",
            servings=2,
            ingredients=[
                {"name": "Pasta", "quantity": "200 g"},
                {"name": "Tomatoes", "quantity": None},
            ],
            instructions=["Boil the pasta.", "Cook the tomatoes and combine."],
            clarification_questions=["How much tomato should be used?"],
        )

        with patch(
            "backend.main.review_recipe",
            new_callable=AsyncMock,
            return_value=expected_review,
        ) as review_recipe:
            response = self.client.post(
                "/api/recipes/analyze",
                data={
                    "source_text": "Pasta with tomatoes",
                    "title": "Tomato pasta",
                    "source_notes": "Family recipe; use less salt.",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["title"], "Tomato pasta")
        self.assertEqual(len(response.json()["ingredients"]), 2)
        self.assertEqual(
            response.json()["clarification_questions"],
            ["How much tomato should be used?"],
        )
        review_recipe.assert_awaited_once()
        self.assertEqual(
            review_recipe.await_args.kwargs["source_notes"],
            "Family recipe; use less salt.",
        )

    def test_analysis_rejects_unsupported_image_type(self) -> None:
        response = self.client.post(
            "/api/recipes/analyze",
            files={"source_image": ("recipe.gif", b"image", "image/gif")},
        )

        self.assertEqual(response.status_code, 415)
