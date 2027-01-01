"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

type EntryMode = "paste" | "image";

export default function RecipeEntryForm() {
  const [mode, setMode] = useState<EntryMode>("paste");
  const [title, setTitle] = useState("");
  const [recipeText, setRecipeText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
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
    setStatus("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (mode === "paste" && !recipeText.trim()) {
      setStatus("Paste a recipe before asking the AI to review it.");
      return;
    }

    if (mode === "image" && !image) {
      setStatus("Choose an image before asking the AI to review it.");
      return;
    }

    setStatus(
      "AI extraction isn't connected yet. Your recipe hasn't been sent or saved.",
    );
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
                onChange={(event) => setRecipeText(event.target.value)}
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
          <button className="submit-recipe-button" type="submit">
            Review with AI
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
          <span className="coming-soon-badge">COMING SOON</span>
        </div>

        <div className="review-fields">
          <div className="review-field">
            <span>Recipe name</span>
            <p>{title.trim() || "Extracted recipe name will appear here"}</p>
          </div>
          <div className="review-field">
            <span>Prep &amp; cook time</span>
            <p>Time details will appear here</p>
          </div>
          <div className="review-field">
            <span>Ingredients</span>
            <p>Ingredients will be organized here</p>
          </div>
          <div className="review-field">
            <span>Instructions</span>
            <p>Cooking steps will appear here</p>
          </div>
        </div>

        <div className="clarification-section">
          <p className="clarification-label">QUESTIONS FOR YOU</p>
          <h3>Need to clarify anything?</h3>
          <p>
            If a detail is missing or unclear, your cooking buddy will ask here
            before saving the recipe.
          </p>
        </div>
      </section>
    </>
  );
}
