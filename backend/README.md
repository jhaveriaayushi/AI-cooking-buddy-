# Recipe analysis API

The FastAPI service accepts pasted recipe text or a JPG, PNG, or WEBP image,
along with an optional recipe title and user summary/notes. It returns validated
structured recipe data and clarification questions, including the supplied
notes in the review. It does not save recipes; Supabase persistence can be
added after the user reviews the result.

The analysis uses the official OpenAI Python SDK and the Responses API with
Pydantic structured output. Set an OpenAI model that supports structured
outputs; image uploads also require a vision-capable model. The API key is read
by the backend only and is never sent to the browser.

## Local setup

1. From the repository root, create `.env` from `.env.example` and set
   `OPENAI_API_KEY` and `OPENAI_MODEL`.
2. Install the backend requirements:

   ```powershell
   .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```

3. Start FastAPI from the repository root:

   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --port 8000
   ```

4. Start Next.js separately with `npm run dev`. The browser calls the FastAPI
   URL configured by `NEXT_PUBLIC_RECIPE_API_URL`.

Run the focused backend tests with:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend\tests
```
