import type { Metadata } from "next";
import Link from "next/link";
import RecipeEntryForm from "./recipe-entry-form";

export const metadata: Metadata = {
  title: "Add a Recipe | Cooking Buddy",
  description:
    "Add a recipe to review its structured details and clarify anything that's missing.",
};

export default function AddRecipePage() {
  return (
    <main className="page-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Cooking Buddy home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M7 3v6m4-6v6m-2-6v18m8-18v18m0-18c2.2 2.1 3 4.1 3 6.3 0 2.1-1.1 3.7-3 4.2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.7"
              />
            </svg>
          </span>
          <span>cooking buddy</span>
        </Link>
        <Link className="back-to-recipes" href="/">
          <span aria-hidden="true">←</span>
          Recipe box
        </Link>
      </header>

      <section className="add-page" aria-labelledby="add-recipe-title">
        <p className="eyebrow">SAVE SOMETHING DELICIOUS</p>
        <h1 id="add-recipe-title">Add a recipe</h1>
        <p className="add-page-intro">
          Paste a recipe or upload an image. Cooking Buddy will organize the
          details and ask about anything that needs clarifying.
        </p>
        <RecipeEntryForm />
      </section>
    </main>
  );
}
