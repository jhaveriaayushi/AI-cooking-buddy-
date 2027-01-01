from pydantic import BaseModel, ConfigDict, Field


class RecipeIngredient(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=160)
    quantity: str | None = Field(default=None, max_length=100)
    notes: str | None = Field(default=None, max_length=240)


class RecipeReview(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    title: str | None = Field(default=None, max_length=180)
    description: str | None = Field(default=None, max_length=600)
    notes: str | None = Field(default=None, max_length=3000)
    servings: int | None = Field(default=None, ge=1, le=100)
    prep_time_minutes: int | None = Field(default=None, ge=0, le=10000)
    cook_time_minutes: int | None = Field(default=None, ge=0, le=10000)
    ingredients: list[RecipeIngredient] = Field(default_factory=list, max_length=150)
    instructions: list[str] = Field(default_factory=list, max_length=100)
    clarification_questions: list[str] = Field(default_factory=list, max_length=15)
