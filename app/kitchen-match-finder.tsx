"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

type KitchenIngredient = {
  name: string;
  aliases: string[];
};

type KitchenRecipe = {
  id: number;
  title: string;
  category: string;
  time: string;
  ingredients: KitchenIngredient[];
};

type SpeechRecognitionAlternative = { transcript: string };
type SpeechRecognitionResult = ArrayLike<SpeechRecognitionAlternative>;
type SpeechRecognitionEvent = { results: ArrayLike<SpeechRecognitionResult> };

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const kitchenRecipes: KitchenRecipe[] = [
  {
    id: 1,
    title: "Creamy tomato pasta",
    category: "Dinner",
    time: "30 min",
    ingredients: [
      { name: "Pasta", aliases: ["pasta", "noodles", "spaghetti"] },
      { name: "Tomatoes", aliases: ["tomato", "tomatoes"] },
      { name: "Garlic", aliases: ["garlic"] },
      { name: "Cream", aliases: ["cream", "heavy cream"] },
      { name: "Parmesan", aliases: ["parmesan", "parm"] },
    ],
  },
  {
    id: 2,
    title: "Roasted veggie tacos",
    category: "Dinner",
    time: "35 min",
    ingredients: [
      { name: "Tortillas", aliases: ["tortilla", "tortillas", "wrap"] },
      { name: "Black beans", aliases: ["bean", "beans"] },
      { name: "Bell pepper", aliases: ["pepper", "peppers", "capsicum"] },
      { name: "Red onion", aliases: ["onion", "onions"] },
      { name: "Lime", aliases: ["lime", "limes"] },
      { name: "Avocado", aliases: ["avocado", "avocados"] },
    ],
  },
  {
    id: 3,
    title: "Lemony chickpea salad",
    category: "Lunch",
    time: "15 min",
    ingredients: [
      { name: "Chickpeas", aliases: ["chickpea", "chickpeas", "garbanzo"] },
      { name: "Cucumber", aliases: ["cucumber", "cucumbers"] },
      { name: "Tomatoes", aliases: ["tomato", "tomatoes"] },
      { name: "Parsley", aliases: ["parsley"] },
      { name: "Feta", aliases: ["feta"] },
      { name: "Lemon", aliases: ["lemon", "lemons"] },
    ],
  },
  {
    id: 4,
    title: "Berry & honey pancakes",
    category: "Breakfast",
    time: "20 min",
    ingredients: [
      { name: "Flour", aliases: ["flour"] },
      { name: "Eggs", aliases: ["egg", "eggs"] },
      { name: "Milk", aliases: ["milk"] },
      { name: "Berries", aliases: ["berry", "berries", "strawberry", "blueberry"] },
      { name: "Honey", aliases: ["honey"] },
    ],
  },
  {
    id: 5,
    title: "Green goddess grain bowl",
    category: "Lunch",
    time: "25 min",
    ingredients: [
      { name: "Quinoa", aliases: ["quinoa"] },
      { name: "Chickpeas", aliases: ["chickpea", "chickpeas", "garbanzo"] },
      { name: "Cucumber", aliases: ["cucumber", "cucumbers"] },
      { name: "Spinach", aliases: ["spinach"] },
      { name: "Avocado", aliases: ["avocado", "avocados"] },
      { name: "Lemon", aliases: ["lemon", "lemons"] },
    ],
  },
];

function normalizeWords(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (word.endsWith("ies") && word.length > 4) {
        return `${word.slice(0, -3)}y`;
      }
      if (word.endsWith("oes") && word.length > 4) {
        return word.slice(0, -2);
      }
      if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) {
        return word.slice(0, -1);
      }
      return word;
    });
}

export default function KitchenMatchFinder() {
  const [ingredients, setIngredients] = useState("");
  const [searchedIngredients, setSearchedIngredients] = useState("");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  const matches = useMemo(() => {
    const available = new Set(normalizeWords(searchedIngredients));
    if (available.size === 0) {
      return [];
    }

    return kitchenRecipes
      .map((recipe) => {
        const have = recipe.ingredients.filter((ingredient) =>
          ingredient.aliases.some((alias) =>
            normalizeWords(alias).some((word) => available.has(word)),
          ),
        );
        const missing = recipe.ingredients.filter(
          (ingredient) => !have.includes(ingredient),
        );
        return { recipe, have, missing };
      })
      .filter((match) => match.have.length > 0)
      .sort(
        (first, second) =>
          second.have.length - first.have.length ||
          first.missing.length - second.missing.length,
      )
      .slice(0, 3);
  }, [searchedIngredients]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = ingredients.trim();
    setSearchedIngredients(query);
    setVoiceMessage(
      query ? "Preview matches use sample recipes; AI matching is coming soon." : "",
    );
  }

  function handleVoiceSearch() {
    const speechWindow = window as SpeechWindow;
    const SpeechRecognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceMessage(
        "Voice search isn't available in this browser. Type your ingredients instead.",
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript.trim();
      if (transcript) {
        setIngredients(transcript);
        setSearchedIngredients(transcript);
        setVoiceMessage(
          "Preview matches use sample recipes; AI matching is coming soon.",
        );
      }
    };
    recognition.onerror = () => {
      setVoiceMessage("We couldn't hear that. Try again or type your ingredients.");
    };
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    setVoiceMessage("");
    setIsListening(true);
    recognition.start();
  }

  return (
    <section className="kitchen-section" aria-labelledby="kitchen-title">
      <div className="kitchen-heading">
        <p className="eyebrow">A LITTLE HELP WITH WHAT YOU HAVE</p>
        <h2 id="kitchen-title">What&apos;s in your kitchen?</h2>
        <p>
          Tell us what&apos;s on hand. We&apos;ll find recipes you can make and
          show what&apos;s missing.
        </p>
      </div>

      <form className="ingredient-search" onSubmit={handleSearch}>
        <label className="visually-hidden" htmlFor="kitchen-ingredients">
          Ingredients you have
        </label>
        <textarea
          id="kitchen-ingredients"
          placeholder="e.g. pasta, tomatoes, garlic, spinach..."
          value={ingredients}
          onChange={(event) => setIngredients(event.target.value)}
          rows={2}
        />
        <div className="ingredient-search-actions">
          <button
            className={`voice-search-button${isListening ? " is-listening" : ""}`}
            type="button"
            aria-pressed={isListening}
            onClick={handleVoiceSearch}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="3" width="6" height="12" rx="3" />
              <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-3 0h6" />
            </svg>
            {isListening ? "Listening..." : "Use voice"}
          </button>
          <button className="find-recipes-button" type="submit">
            Find recipes
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>

      {voiceMessage && (
        <p className="match-feedback" aria-live="polite">
          {voiceMessage}
        </p>
      )}

      {searchedIngredients && (
        <div className="match-results" aria-live="polite">
          <div className="match-results-heading">
            <div>
              <p className="eyebrow">RECIPE IDEAS · PREVIEW</p>
              <h3>Here&apos;s what you could make</h3>
            </div>
            {matches.length > 0 && (
              <span className="match-result-count">
                Top {matches.length} matches
              </span>
            )}
          </div>

          {matches.length > 0 ? (
            <div className="match-grid">
              {matches.map(({ recipe, have, missing }) => {
                const readiness =
                  missing.length === 0
                    ? "ready"
                    : missing.length <= 2
                      ? "close"
                      : "more";
                const readinessLabel =
                  readiness === "ready"
                    ? "Ready to make"
                    : readiness === "close"
                      ? "Almost there"
                      : "A few things missing";

                return (
                  <article
                    className={`match-card match-${readiness}`}
                    key={recipe.id}
                  >
                    <div className="match-card-header">
                      <span className="match-category">{recipe.category}</span>
                      <span className="match-readiness">{readinessLabel}</span>
                    </div>
                    <h4>{recipe.title}</h4>
                    <p className="match-meta">
                      {have.length} of {recipe.ingredients.length} ingredients
                      &nbsp;·&nbsp; {recipe.time}
                    </p>
                    <p className="match-have">
                      <strong>You have:</strong>{" "}
                      {have.map((ingredient) => ingredient.name).join(", ")}
                    </p>
                    <p className="match-missing">
                      <strong>Missing:</strong>{" "}
                      {missing.length > 0
                        ? missing.map((ingredient) => ingredient.name).join(", ")
                        : "Nothing — you're all set!"}
                    </p>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="match-empty">
              No matches yet. Try adding ingredients like pasta, tomatoes,
              chickpeas or eggs.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
