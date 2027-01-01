"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

type EntryMode = "paste" | "image";

type RecipeIngredient = {
  name: string;
  quantity: string | null;
  notes: string | null;
};

type RecipeReview = {
  title: string | null;
  notes: string | null;
  servings: number | null;
  prep_time_minutes: number | null;
  cook_time_minutes: number | null;
  ingredients: RecipeIngredient[];
  instructions: string[];
  clarification_questions: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRecipeReview(value: unknown): value is RecipeReview {
  if (
    !isRecord(value) ||
    (value.title !== null && typeof value.title !== "string") ||
    (value.notes !== null && typeof value.notes !== "string") ||
    (value.servings !== null && typeof value.servings !== "number") ||
    (value.prep_time_minutes !== null &&
      typeof value.prep_time_minutes !== "number") ||
    (value.cook_time_minutes !== null &&
      typeof value.cook_time_minutes !== "number") ||
    !Array.isArray(value.ingredients) ||
    !Array.isArray(value.instructions) ||
    !value.instructions.every((step) => typeof step === "string") ||
    !Array.isArray(value.clarification_questions) ||
    !value.clarification_questions.every((question) => typeof question === "string")
  ) {
    return false;
  }

  return value.ingredients.every(
    (ingredient) =>
      isRecord(ingredient) &&
      typeof ingredient.name === "string" &&
      (ingredient.quantity === null || typeof ingredient.quantity === "string") &&
      (ingredient.notes === null || typeof ingredient.notes === "string"),
  );
}

function formatMinutes(minutes: number | null) {
  return minutes === null ? "Not provided" : `${minutes} min`;
}

export default function RecipeEntryForm() {
  const [mode, setMode] = useState<EntryMode>("paste");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [recipeText, setRecipeText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [review, setReview] = useState<RecipeReview | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedImage = event.currentTarget.files?.[0] ?? null;
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(
      selectedImage
        ? URL.createObjectURL(selectedImage)
        : null,
    );
    setImage(selectedImage);
    setReview(null);
    setStatus("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (mode === "paste" && !recipeText.trim()) {
      setStatus("Paste a recipe before asking the AI to review it.");
      return;
    }

    if (mode === "image" && !image) {
      setStatus("Choose an image before asking the AI to review it.");
      return;
    }

    const formData = new FormData();
    if (mode === "paste") {
      formData.append("source_text", recipeText.trim());
    } else if (image) {
      formData.append("source_image", image);
    }
    if (title.trim()) {
      formData.append("title", title.trim());
    }
    if (notes.trim()) {
      formData.append("source_notes", notes.trim());
    }

    setIsAnalyzing(true);
    setReview(null);
    setStatus("");

    try {
      const apiBaseUrl =
        process.env.NEXT_PUBLIC_RECIPE_API_URL?.replace(/\/+$/, "") ??
        "http://localhost:8000";
      const response = await fetch(`${apiBaseUrl}/api/recipes/analyze`, {
        method: "POST",
        body: formData,
      });
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error("The recipe API returned an unreadable response.");
      }

      if (!response.ok) {
        const detail =
          isRecord(payload) && typeof payload.detail === "string"
            ? payload.detail
            : `Recipe analysis failed (${response.status}).`;
        throw new Error(detail);
      }
      if (!isRecipeReview(payload)) {
        throw new Error("The recipe API returned an invalid review.");
      }

      setReview(payload);
      if (payload.title && !title.trim()) {
        setTitle(payload.title);
      }
      setStatus("Review ready. Check the details and questions below.");
    } catch (error: unknown) {
      if (error instanceof TypeError) {
        setStatus(
          "Could not reach the recipe API. Check that the Python backend is running.",
        );
      } else if (error instanceof Error) {
        setStatus(error.message);
      } else {
        setStatus("Recipe analysis failed for an unexpected reason.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <>
      <form className="recipe-entry-card" onSubmit={handleSubmit}>
        <div
          className="entry-mode-picker"
          role="tablist"
          aria-label="Recipe source"
        >
          <button
            className={`entry-mode${mode === "paste" ? " is-active" : ""}`}
            id="paste-tab"
            type="button"
            role="tab"
            aria-selected={mode === "paste"}
            aria-controls="paste-panel"
            onClick={() => {
              setMode("paste");
              setReview(null);
              setStatus("");
            }}
          >
            <span aria-hidden="true">¶</span>
            Paste recipe
          </button>
          <button
            className={`entry-mode${mode === "image" ? " is-active" : ""}`}
            id="image-tab"
            type="button"
            role="tab"
            aria-selected={mode === "image"}
            aria-controls="image-panel"
            onClick={() => {
              setMode("image");
              setReview(null);
              setStatus("");
            }}
          >
            <span aria-hidden="true">▧</span>
            Upload image
          </button>
        </div>

        <div className="entry-fields">
          <label className="field-label" htmlFor="recipe-title">
            Recipe name <span>Optional</span>
          </label>
          <input
            className="text-field"
            id="recipe-title"
            type="text"
            placeholder="e.g. Grandma's apple cake"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <div className="entry-panel">
            <label className="field-label" htmlFor="recipe-notes">
              Summary / notes <span>Optional</span>
            </label>
            <textarea
              className="text-field recipe-notes-textarea"
              id="recipe-notes"
              placeholder="Add context for the AI, such as a short summary, family notes, or changes you made."
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                setReview(null);
                setStatus("");
              }}
              maxLength={3000}
            />
          </div>

          {mode === "paste" ? (
            <div
              className="entry-panel"
              id="paste-panel"
              role="tabpanel"
              aria-labelledby="paste-tab"
            >
              <label className="field-label" htmlFor="recipe-text">
                Recipe text
              </label>
              <textarea
                className="text-field recipe-textarea"
                id="recipe-text"
                placeholder={`Paste the ingredients and instructions here...\n\n2 cups flour\n1 cup milk\n\nMix everything together and bake...`}
                value={recipeText}
                onChange={(event) => {
                  setRecipeText(event.target.value);
                  setReview(null);
                  setStatus("");
                }}
                required
              />
            </div>
          ) : (
            <div
              className="entry-panel"
              id="image-panel"
              role="tabpanel"
              aria-labelledby="image-tab"
            >
              <label className="field-label" htmlFor="recipe-image">
                Recipe image
              </label>
              <label className={`image-dropzone${image ? " has-image" : ""}`}>
                <input
                  className="visually-hidden"
                  id="recipe-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {imagePreview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="image-preview"
                      src={imagePreview}
                      alt={`Preview of ${image?.name ?? "selected recipe image"}`}
                    />
                    <span className="selected-file">{image?.name}</span>
                    <span className="upload-hint">
                      Choose a different image
                    </span>
                  </>
                ) : (
                  <>
                    <span className="upload-icon" aria-hidden="true">
                      ↑
                    </span>
                    <span className="upload-title">
                      Choose an image to upload
                    </span>
                    <span className="upload-hint">
                      A photo or screenshot of your recipe
                    </span>
                    <span className="upload-formats">JPG, PNG or WEBP</span>
                  </>
                )}
              </label>
            </div>
          )}
        </div>

        <div className="entry-actions">
          <p className="entry-status" aria-live="polite">
            {status}
          </p>
          <button
            className="submit-recipe-button"
            type="submit"
            disabled={isAnalyzing}
          >
            {isAnalyzing ? "Analyzing..." : "Review with AI"}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>

      <section
        className="recipe-review"
        aria-labelledby="recipe-review-title"
      >
        <div className="review-heading">
          <div>
            <p className="eyebrow">AI RECIPE REVIEW</p>
            <h2 id="recipe-review-title">Recipe details</h2>
          </div>
          <span className="coming-soon-badge">
            {review ? "AI REVIEW" : "READY FOR AI"}
          </span>
        </div>

        <div className="review-fields">
          <div className="review-field">
            <span>Recipe name</span>
            <p>
              {title.trim() ||
                review?.title ||
                "Extracted recipe name will appear here"}
            </p>
          </div>
          <div className="review-field">
            <span>Notes</span>
            <p>
              {review?.notes ||
                notes.trim() ||
                "Your recipe notes will appear here"}
            </p>
          </div>
          <div className="review-field">
            <span>Prep &amp; cook time</span>
            <p>
              {review
                ? `${formatMinutes(review.prep_time_minutes)} prep · ${formatMinutes(review.cook_time_minutes)} cook`
                : "Time details will appear here"}
            </p>
          </div>
          <div className="review-field">
            <span>Servings</span>
            <p>
              {review?.servings
                ? `${review.servings} servings`
                : "Serving details will appear here"}
            </p>
          </div>
          <div className="review-field">
            <span>Ingredients</span>
            {review ? (
              review.ingredients.length > 0 ? (
                <ul className="extracted-ingredients">
                  {review.ingredients.map((ingredient, index) => (
                    <li key={`${ingredient.name}-${index}`}>
                      {ingredient.quantity && <span>{ingredient.quantity} </span>}
                      {ingredient.name}
                      {ingredient.notes && `, ${ingredient.notes}`}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No ingredients could be extracted.</p>
              )
            ) : (
              <p>Ingredients will be organized here</p>
            )}
          </div>
          <div className="review-field">
            <span>Instructions</span>
            {review ? (
              review.instructions.length > 0 ? (
                <ol className="extracted-instructions">
                  {review.instructions.map((step, index) => (
                    <li key={`${index}-${step}`}>{step}</li>
                  ))}
                </ol>
              ) : (
                <p>No instructions could be extracted.</p>
              )
            ) : (
              <p>Cooking steps will appear here</p>
            )}
          </div>
        </div>

        <div className="clarification-section">
          <p className="clarification-label">QUESTIONS FOR YOU</p>
          <h3>
            {review?.clarification_questions.length
              ? "A few things to clarify"
              : "Need to clarify anything?"}
          </h3>
          {review?.clarification_questions.length ? (
            <ul className="clarification-list">
              {review.clarification_questions.map((question, index) => (
                <li key={`${index}-${question}`}>{question}</li>
              ))}
            </ul>
          ) : (
            <p>
              {review
                ? "No follow-up questions from the AI. Review the extracted details before saving."
                : "If a detail is missing or unclear, your cooking buddy will ask here before saving the recipe."}
            </p>
          )}
        </div>
        <p className="analysis-note">
          Analysis only for now. This recipe is not saved to Supabase.
        </p>
      </section>
    </>
  );
}
