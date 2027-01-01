"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Recipe = {
  id: number;
  title: string;
  description: string;
  category: string;
  time: string;
  image: string;
  imageAlt: string;
  servings: number;
  ingredients: string[];
  instructions: string[];
};

const recipes: Recipe[] = [
  {
    id: 1,
    title: "Green goddess grain bowl",
    description: "Herby dressing, warm grains & all the crunchy greens.",
    category: "Lunch",
    time: "25 min",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A colorful bowl of fresh greens and vegetables",
    servings: 2,
    ingredients: [
      "1 cup quinoa",
      "1 can chickpeas, drained",
      "1 cucumber, chopped",
      "2 cups baby spinach",
      "1 avocado, sliced",
      "1 lemon",
      "2 tbsp tahini",
      "2 tbsp olive oil",
    ],
    instructions: [
      "Rinse the quinoa, then cook according to the package instructions.",
      "Whisk the tahini, lemon juice, olive oil, and a splash of water until smooth.",
      "Divide the quinoa between bowls. Add chickpeas, cucumber, spinach, and avocado.",
      "Drizzle with the dressing and serve.",
    ],
  },
  {
    id: 2,
    title: "Creamy tomato pasta",
    description: "A cozy, one-pan favorite with a little parmesan.",
    category: "Dinner",
    time: "30 min",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Pasta with fresh tomatoes and herbs",
    servings: 4,
    ingredients: [
      "12 oz pasta",
      "1 tbsp olive oil",
      "3 cloves garlic, minced",
      "1 can crushed tomatoes",
      "1/2 cup heavy cream",
      "1/3 cup grated parmesan",
      "Fresh basil",
      "Salt and black pepper",
    ],
    instructions: [
      "Cook the pasta in salted water until just al dente. Save 1/2 cup of pasta water.",
      "Warm the olive oil in a large pan. Add the garlic and cook until fragrant.",
      "Stir in the tomatoes and simmer for 10 minutes. Add the cream and parmesan.",
      "Toss the pasta with the sauce, adding pasta water as needed. Season and finish with basil.",
    ],
  },
  {
    id: 3,
    title: "Berry & honey pancakes",
    description: "Fluffy weekend pancakes piled high with berries.",
    category: "Breakfast",
    time: "20 min",
    image:
      "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A stack of pancakes topped with berries",
    servings: 4,
    ingredients: [
      "1 1/2 cups all-purpose flour",
      "2 tbsp sugar",
      "2 tsp baking powder",
      "1 egg",
      "1 1/4 cups milk",
      "2 tbsp melted butter",
      "1 cup mixed berries",
      "Honey, to serve",
    ],
    instructions: [
      "Whisk the flour, sugar, and baking powder together in a bowl.",
      "Whisk the egg, milk, and melted butter in a second bowl, then stir into the dry ingredients.",
      "Cook small scoops of batter in a buttered pan over medium heat. Flip when bubbles appear.",
      "Serve warm with berries and a drizzle of honey.",
    ],
  },
  {
    id: 4,
    title: "Roasted veggie tacos",
    description: "Smoky, colorful veggies with a bright lime slaw.",
    category: "Dinner",
    time: "35 min",
    image:
      "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Fresh tacos filled with vegetables",
    servings: 4,
    ingredients: [
      "8 small tortillas",
      "1 bell pepper, sliced",
      "1 red onion, sliced",
      "1 can black beans, drained",
      "1 tsp smoked paprika",
      "1 lime",
      "1 avocado",
      "Fresh cilantro",
    ],
    instructions: [
      "Heat the oven to 425°F (220°C). Toss the bell pepper and onion with oil and smoked paprika.",
      "Roast the vegetables for 20 minutes, turning once, until tender and lightly browned.",
      "Warm the black beans in a small pan and season to taste.",
      "Fill warm tortillas with beans and roasted vegetables. Top with avocado, lime, and cilantro.",
    ],
  },
  {
    id: 5,
    title: "Lemony chickpea salad",
    description: "A fresh, feel-good lunch that comes together fast.",
    category: "Lunch",
    time: "15 min",
    image:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A fresh salad with vegetables and chickpeas",
    servings: 2,
    ingredients: [
      "1 can chickpeas, drained",
      "1 cucumber, diced",
      "1 cup cherry tomatoes, halved",
      "1/4 red onion, finely chopped",
      "1/3 cup crumbled feta",
      "1 lemon",
      "2 tbsp olive oil",
      "Fresh parsley",
    ],
    instructions: [
      "Add the chickpeas, cucumber, tomatoes, and red onion to a large bowl.",
      "Whisk the lemon juice with olive oil, salt, and black pepper.",
      "Pour the dressing over the salad and toss to combine.",
      "Top with feta and chopped parsley. Serve right away or chill for later.",
    ],
  },
  {
    id: 6,
    title: "Sunday banana bread",
    description: "Soft in the middle, golden on top, gone by Monday.",
    category: "Dessert",
    time: "1 hr",
    image:
      "https://images.unsplash.com/photo-1606101209860-7c89e6bc5c12?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Freshly baked banana bread",
    servings: 8,
    ingredients: [
      "3 ripe bananas, mashed",
      "1/3 cup melted butter",
      "3/4 cup sugar",
      "1 egg",
      "1 tsp vanilla extract",
      "1 1/2 cups all-purpose flour",
      "1 tsp baking soda",
      "Pinch of salt",
    ],
    instructions: [
      "Heat the oven to 350°F (175°C). Grease a 9×5-inch loaf pan.",
      "Stir the mashed bananas and melted butter together. Mix in the sugar, egg, and vanilla.",
      "Fold in the flour, baking soda, and salt just until combined.",
      "Pour into the pan and bake for 50–60 minutes, until a toothpick comes out clean. Cool before slicing.",
    ],
  },
];

const categories = ["All recipes", "Breakfast", "Lunch", "Dinner", "Dessert"];

export default function RecipeBrowser() {
  const [activeCategory, setActiveCategory] = useState("All recipes");
  const [query, setQuery] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!selectedRecipe || !dialogRef.current) {
      return;
    }

    const dialog = dialogRef.current;
    dialog.showModal();

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, [selectedRecipe]);

  function closeRecipe() {
    dialogRef.current?.close();
    setSelectedRecipe(null);
  }

  const filteredRecipes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return recipes.filter((recipe) => {
      const matchesCategory =
        activeCategory === "All recipes" || recipe.category === activeCategory;
      const matchesQuery =
        !normalizedQuery ||
        `${recipe.title} ${recipe.description} ${recipe.category}`
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  return (
    <section className="recipe-section" aria-labelledby="recipes-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">A FEW OF YOUR FAVORITES</p>
          <h2 id="recipes-heading">Your recipes</h2>
        </div>
        <label className="search-box">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.2 4.2" />
          </svg>
          <span className="visually-hidden">Search recipes</span>
          <input
            type="search"
            placeholder="Find a recipe..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      <div className="recipe-toolbar">
        <div className="category-list" aria-label="Filter by category">
          {categories.map((category) => (
            <button
              className={`category-button${activeCategory === category ? " is-active" : ""}`}
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <p className="recipe-count" aria-live="polite">
          {filteredRecipes.length}{" "}
          {filteredRecipes.length === 1 ? "recipe" : "recipes"}
        </p>
      </div>

      {filteredRecipes.length > 0 ? (
        <div className="recipe-grid">
          {filteredRecipes.map((recipe) => (
            <article className="recipe-card" key={recipe.id}>
              <button
                className="recipe-card-trigger"
                type="button"
                aria-label={`View full recipe: ${recipe.title}`}
                onClick={() => setSelectedRecipe(recipe)}
              >
                <div
                  className="recipe-image"
                  role="img"
                  aria-label={recipe.imageAlt}
                  style={{ backgroundImage: `url("${recipe.image}")` }}
                >
                  <span className="recipe-time">{recipe.time}</span>
                </div>
                <div className="recipe-card-copy">
                  <p className="recipe-category">{recipe.category}</p>
                  <h3>{recipe.title}</h3>
                  <p className="recipe-description">{recipe.description}</p>
                </div>
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span aria-hidden="true">⌕</span>
          <h3>No recipes found</h3>
          <p>Try another search or choose a different category.</p>
        </div>
      )}

      {selectedRecipe && (
        <dialog
          className="recipe-dialog"
          ref={dialogRef}
          aria-labelledby={`recipe-title-${selectedRecipe.id}`}
          onCancel={(event) => {
            event.preventDefault();
            closeRecipe();
          }}
          onClick={(event) => {
            if (event.target === dialogRef.current) {
              closeRecipe();
            }
          }}
        >
          <div className="recipe-detail">
            <div
              className="recipe-detail-photo"
              style={{ backgroundImage: `url("${selectedRecipe.image}")` }}
            >
              <span className="visually-hidden">
                {selectedRecipe.imageAlt}
              </span>
              <button
                className="recipe-dialog-close"
                type="button"
                aria-label="Close recipe"
                onClick={closeRecipe}
                autoFocus
              >
                ×
              </button>
            </div>
            <div className="recipe-detail-content">
              <div className="recipe-detail-heading">
                <div>
                  <p className="recipe-category">{selectedRecipe.category}</p>
                  <h2 id={`recipe-title-${selectedRecipe.id}`}>
                    {selectedRecipe.title}
                  </h2>
                  <p>{selectedRecipe.description}</p>
                </div>
                <div className="recipe-detail-facts">
                  <span>{selectedRecipe.time}</span>
                  <span>
                    Serves {selectedRecipe.servings}
                  </span>
                </div>
              </div>
              <div className="recipe-detail-columns">
                <section aria-labelledby="ingredients-heading">
                  <h3 id="ingredients-heading">Ingredients</h3>
                  <ul className="ingredient-list">
                    {selectedRecipe.ingredients.map((ingredient) => (
                      <li key={ingredient}>{ingredient}</li>
                    ))}
                  </ul>
                </section>
                <section aria-labelledby="instructions-heading">
                  <h3 id="instructions-heading">Instructions</h3>
                  <ol className="instruction-list">
                    {selectedRecipe.instructions.map((instruction, index) => (
                      <li key={instruction}>
                        <span className="instruction-step">{index + 1}</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
