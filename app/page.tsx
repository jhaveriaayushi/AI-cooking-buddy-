import Link from "next/link";
import KitchenMatchFinder from "./kitchen-match-finder";
import RecipeBrowser from "./recipe-browser";

export default function Home() {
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
        <span className="header-note">YOUR LITTLE CORNER OF THE KITCHEN</span>
        <Link className="add-recipe-link" href="/add-recipe">
          <span aria-hidden="true">+</span>
          Add recipe
        </Link>
      </header>

      <section className="welcome" aria-labelledby="page-title">
        <div className="welcome-copy">
          <p className="eyebrow">YOUR RECIPE BOX</p>
          <h1 id="page-title">
            Good things
            <br />
            are <span>cooking.</span>
          </h1>
          <p className="welcome-description">
            All your saved recipes, ready for whenever hunger strikes.
          </p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="art-sun" />
          <span className="art-leaf art-leaf-one" />
          <span className="art-leaf art-leaf-two" />
          <span className="art-bowl">
            <span />
          </span>
          <span className="art-sparkle art-sparkle-one">✳</span>
          <span className="art-sparkle art-sparkle-two">✳</span>
        </div>
      </section>

      <KitchenMatchFinder />

      <RecipeBrowser />

      <footer className="site-footer">
        <span>Made for the love of a good meal.</span>
        <span>COOKING BUDDY</span>
      </footer>
    </main>
  );
}
