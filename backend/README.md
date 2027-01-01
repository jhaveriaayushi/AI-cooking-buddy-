# Recipe analysis API

The FastAPI service accepts pasted recipe text or a JPG, PNG, or WEBP image,
then returns validated structured recipe data and clarification questions. It
does not save recipes; Supabase persistence can be added after the user reviews
the result.

The model settings use an OpenAI-compatible Chat Completions endpoint so the
provider can be selected later. For image uploads, choose a vision-capable model
that supports JSON mode.

## Local setup

1. From the repository root, create `.env` from `.env.example` and set
   `AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL`.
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
